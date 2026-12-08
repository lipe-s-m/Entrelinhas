import { randomUUID } from 'node:crypto'
import { statSync } from 'node:fs'
import { copyFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import app from '@adonisjs/core/services/app'
import factory from '@adonisjs/lucid/factories'
import Video from '#models/video'
import { videoGenres } from '#validators/video'
import { videoStorageDirectory } from '#services/video_storage'
import { UserFactory } from '#database/factories/user_factory'
import { VideoChoiceFactory } from '#database/factories/video_choice_factory'

// Todo vídeo gerado aponta para uma cópia do clipe técnico de um segundo dos testes.
const sampleVideo = app.makePath('tests/fixtures/video-teste.mp4')

const titles = [
  'O farol que piscava ao contrário',
  'A última estação do metrô',
  'Cartas para o futuro',
  'O gato que sabia demais',
  'Noite no museu de bairro',
  'A chave sem fechadura',
  'Sinal fraco na montanha',
  'O robô que aprendeu a sonhar',
  'Receita da avó',
  'A ponte de neblina',
]

const openings = [
  'Uma mensagem estranha chega no meio da madrugada e muda os planos de todo mundo.',
  'Dois amigos encontram um mapa desenhado à mão dentro de um livro da biblioteca.',
  'Na véspera da prova, a cidade inteira fica sem energia — menos a casa de Júlia.',
  'Um pacote sem remetente aparece na porta, com um bilhete: "não abra antes das 18h".',
  'O elevador do prédio para em um andar que não existe no painel.',
]

export const VideoFactory = factory
  .define(Video, ({ faker }) => ({
    title: faker.helpers.arrayElement(titles),
    synopsis: faker.helpers.arrayElement(openings),
    genre: faker.helpers.arrayElement(videoGenres),
    fileName: `${randomUUID()}.mp4`,
    originalName: `${faker.system.fileName({ extensionCount: 0 })}.mp4`,
    fileSize: statSync(sampleVideo).size,
  }))
  .relation('author', () => UserFactory)
  .relation('choices', () => VideoChoiceFactory)
  .after('create', async (_, video) => {
    const directory = videoStorageDirectory()
    await mkdir(directory, { recursive: true })
    await copyFile(sampleVideo, path.join(directory, video.fileName))
  })
  .build()
