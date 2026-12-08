import { VideoChoiceSchema } from '#database/schema'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Video from '#models/video'

/** Uma escolha leva a outra cena (targetVideoId) ou termina a história em texto (result). */
export default class VideoChoice extends VideoChoiceSchema {
  @belongsTo(() => Video, { foreignKey: 'videoId' })
  declare video: BelongsTo<typeof Video>

  @belongsTo(() => Video, { foreignKey: 'targetVideoId' })
  declare target: BelongsTo<typeof Video>

  get leadsToScene() {
    return this.targetVideoId !== null
  }
}
