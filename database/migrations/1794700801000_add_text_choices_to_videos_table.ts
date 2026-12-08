import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'videos'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('choice_one_label', 120).nullable()
      table.text('choice_one_result').nullable()
      table.string('choice_two_label', 120).nullable()
      table.text('choice_two_result').nullable()
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumns(
        'choice_one_label',
        'choice_one_result',
        'choice_two_label',
        'choice_two_result'
      )
    })
  }
}
