import { VideoSchema } from '#database/schema'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from '#models/user'

/** O schema é gerado pela migration; o model concentra o comportamento do vídeo. */
export default class Video extends VideoSchema {
  @belongsTo(() => User, { foreignKey: 'userId' })
  declare author: BelongsTo<typeof User>

  /** Vídeos antigos ou enviados sem escolhas continuam funcionando normalmente. */
  get choices() {
    if (
      !this.choiceOneLabel ||
      !this.choiceOneResult ||
      !this.choiceTwoLabel ||
      !this.choiceTwoResult
    )
      return []

    return [
      { id: '1', label: this.choiceOneLabel, consequence: this.choiceOneResult },
      { id: '2', label: this.choiceTwoLabel, consequence: this.choiceTwoResult },
    ]
  }

  get sizeLabel() {
    return `${(this.fileSize / (1024 * 1024)).toLocaleString('pt-BR', {
      maximumFractionDigits: 1,
    })} MB`
  }
}
