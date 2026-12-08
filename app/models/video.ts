import { VideoSchema } from '#database/schema'
import { belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import User from '#models/user'
import VideoChoice from '#models/video_choice'

/**
 * O schema é gerado pela migration; o model concentra o comportamento do vídeo.
 * Cada vídeo é uma cena. A cena inicial (rootVideoId nulo) representa a história
 * no catálogo; as cenas seguintes apontam para ela.
 */
export default class Video extends VideoSchema {
  @belongsTo(() => User, { foreignKey: 'userId' })
  declare author: BelongsTo<typeof User>

  @belongsTo(() => Video, { foreignKey: 'rootVideoId' })
  declare root: BelongsTo<typeof Video>

  @hasMany(() => Video, { foreignKey: 'rootVideoId' })
  declare scenes: HasMany<typeof Video>

  @hasMany(() => VideoChoice, { foreignKey: 'videoId' })
  declare choices: HasMany<typeof VideoChoice>

  get isOpening() {
    return this.rootVideoId === null
  }

  /** Id da cena inicial da história a que este vídeo pertence. */
  get storyId() {
    return this.rootVideoId ?? this.id
  }

  /** Autorização da remoção: o autor apaga os próprios vídeos; o administrador, qualquer um. */
  canBeRemovedBy(user?: Pick<User, 'id' | 'isAdmin'> | null) {
    return !!user && (user.id === this.userId || user.isAdmin)
  }

  get sizeLabel() {
    return `${(this.fileSize / (1024 * 1024)).toLocaleString('pt-BR', {
      maximumFractionDigits: 1,
    })} MB`
  }
}
