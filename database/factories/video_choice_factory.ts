import factory from '@adonisjs/lucid/factories'
import VideoChoice from '#models/video_choice'

const labels = ['Seguir o sinal', 'Voltar para casa', 'Abrir a caixa', 'Chamar ajuda']

/** Escolha que termina em texto; use merge({ targetVideoId }) para levar a outra cena. */
export const VideoChoiceFactory = factory
  .define(VideoChoice, ({ faker }) => ({
    position: 1,
    label: faker.helpers.arrayElement(labels),
    targetVideoId: null,
    result: faker.lorem.sentence(),
  }))
  .build()
