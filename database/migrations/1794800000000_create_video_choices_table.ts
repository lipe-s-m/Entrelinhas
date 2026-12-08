import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Histórias ramificadas: cada vídeo passa a ser uma cena. A cena inicial tem
 * root_video_id nulo e aparece no catálogo; as demais apontam para ela.
 * As escolhas saem das quatro colunas de texto e viram linhas de video_choices,
 * que levam a outra cena (target_video_id) ou terminam em um texto (result).
 */
export default class extends BaseSchema {
  protected tableName = 'video_choices'

  async up() {
    // No SQLite, remover colunas recria a tabela "videos". Com as chaves estrangeiras
    // ativas, isso apagaria em cascata qualquer linha filha já criada. Por isso as
    // escolhas antigas são lidas para a memória, as colunas saem primeiro e só depois
    // a tabela nova é criada e preenchida.
    let legacyChoices: Record<string, unknown>[] = []
    this.defer(async (db) => {
      const videos = await db
        .from('videos')
        .select('id', 'choice_one_label', 'choice_one_result')
        .select('choice_two_label', 'choice_two_result', 'created_at')
        .whereNotNull('choice_one_label')
        .whereNotNull('choice_one_result')
        .whereNotNull('choice_two_label')
        .whereNotNull('choice_two_result')
      legacyChoices = videos.flatMap((video) => [
        {
          video_id: video.id,
          position: 1,
          label: video.choice_one_label,
          result: video.choice_one_result,
          created_at: video.created_at,
        },
        {
          video_id: video.id,
          position: 2,
          label: video.choice_two_label,
          result: video.choice_two_result,
          created_at: video.created_at,
        },
      ])
    })

    this.schema.alterTable('videos', (table) => {
      table.dropColumns(
        'choice_one_label',
        'choice_one_result',
        'choice_two_label',
        'choice_two_result'
      )
    })

    this.schema.alterTable('videos', (table) => {
      table
        .integer('root_video_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('videos')
        .onDelete('CASCADE')
    })

    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table
        .integer('video_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('videos')
        .onDelete('CASCADE')
      table.integer('position').unsigned().notNullable()
      table.string('label', 120).notNullable()
      table
        .integer('target_video_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('videos')
        .onDelete('CASCADE')
      table.text('result').nullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
      table.unique(['video_id', 'position'])
    })

    this.defer(async (db) => {
      if (legacyChoices.length) await db.table(this.tableName).multiInsert(legacyChoices)
    })
  }

  async down() {
    this.schema.alterTable('videos', (table) => {
      table.string('choice_one_label', 120).nullable()
      table.text('choice_one_result').nullable()
      table.string('choice_two_label', 120).nullable()
      table.text('choice_two_result').nullable()
    })

    // Só as escolhas em texto cabem no formato antigo; ligações entre cenas se perdem.
    this.defer(async (db) => {
      const choices = await db.from(this.tableName).whereNull('target_video_id')
      for (const choice of choices) {
        const prefix = choice.position === 1 ? 'choice_one' : 'choice_two'
        await db
          .from('videos')
          .where('id', choice.video_id)
          .update({ [`${prefix}_label`]: choice.label, [`${prefix}_result`]: choice.result })
      }
    })

    // A tabela filha sai antes de "videos" ser recriada pela remoção da coluna.
    this.schema.dropTable(this.tableName)
    this.schema.alterTable('videos', (table) => {
      table.dropForeign('root_video_id')
      table.dropColumn('root_video_id')
    })
  }
}
