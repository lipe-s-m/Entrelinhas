import vine, { SimpleMessagesProvider } from '@vinejs/vine'
import { videoGenres } from '#validators/video'

const messages = new SimpleMessagesProvider(
  {
    'required': 'O campo {{ field }} é obrigatório.',
    'string': 'Preencha {{ field }} com um texto.',
    'minLength': 'Use pelo menos {{ min }} caracteres em {{ field }}.',
    'maxLength': 'Use no máximo {{ max }} caracteres em {{ field }}.',
    'regex': 'Escolha um destino da lista.',
    'enum': 'Selecione um dos gêneros disponíveis.',
    'file': 'Selecione um arquivo de vídeo MP4.',
    'file.size': 'O vídeo deve ter no máximo 80 MB.',
    'file.extname': 'Envie um vídeo no formato MP4.',
  },
  {
    title: 'título',
    synopsis: 'descrição',
    genre: 'gênero',
    video: 'arquivo de vídeo',
    choiceOneLabel: 'o texto da escolha 1',
    choiceOneResult: 'o final da escolha 1',
    choiceTwoLabel: 'o texto da escolha 2',
    choiceTwoResult: 'o final da escolha 2',
  }
)

/** Nova cena de uma história: gênero e autor vêm da cena inicial. */
export const sceneUploadValidator = vine.create({
  title: vine.string().trim().minLength(3).maxLength(120),
  synopsis: vine.string().trim().maxLength(2000).nullable().optional(),
  video: vine.file({ size: '80mb', extnames: ['mp4'] }),
})
sceneUploadValidator.messagesProvider = messages

const replacementVideo = () => vine.file({ size: '80mb', extnames: ['mp4'] }).optional()

/** Editar uma cena seguinte: o vídeo só é trocado se um novo MP4 for enviado. */
export const sceneUpdateValidator = vine.create({
  title: vine.string().trim().minLength(3).maxLength(120),
  synopsis: vine.string().trim().maxLength(2000).nullable().optional(),
  video: replacementVideo(),
})
sceneUpdateValidator.messagesProvider = messages

/** Editar a cena inicial: ela é a história no catálogo, então sinopse e gênero são obrigatórios. */
export const openingUpdateValidator = vine.create({
  title: vine.string().trim().minLength(3).maxLength(120),
  synopsis: vine.string().trim().minLength(10).maxLength(2000),
  genre: vine.enum(videoGenres),
  video: replacementVideo(),
})
openingUpdateValidator.messagesProvider = messages

// Campos vazios viram "ausentes"; as regras entre campos ficam em planSceneChoices.
const optionalText = (min: number, max: number) =>
  vine
    .string()
    .parse((value) => (typeof value === 'string' && !value.trim() ? undefined : value))
    .trim()
    .minLength(min)
    .maxLength(max)
    .optional()

const destination = () =>
  vine
    .string()
    .trim()
    .regex(/^(texto|\d{1,9})$/)
    .optional()

/** Forma dos campos; a coerência com o grafo é conferida pelo service story_graph. */
export const sceneChoicesValidator = vine.create({
  choiceOneLabel: optionalText(2, 120),
  choiceOneTarget: destination(),
  choiceOneResult: optionalText(2, 2000),
  choiceTwoLabel: optionalText(2, 120),
  choiceTwoTarget: destination(),
  choiceTwoResult: optionalText(2, 2000),
})
sceneChoicesValidator.messagesProvider = messages
