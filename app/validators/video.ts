import vine, { SimpleMessagesProvider } from '@vinejs/vine'

export const videoGenres = [
  'Fantasia',
  'Aventura',
  'Mistério',
  'Comédia',
  'Ficção científica',
  'Drama',
] as const

const choiceFields = ['choiceOneLabel', 'choiceOneResult', 'choiceTwoLabel', 'choiceTwoResult']

// O grupo é opcional; se um texto for preenchido, os quatro passam a ser obrigatórios.
const choiceText = (maxLength: number) =>
  vine
    .string()
    .parse((value) => (typeof value === 'string' && !value.trim() ? undefined : value))
    .trim()
    .minLength(2)
    .maxLength(maxLength)
    .optional()
    .requiredWhen((field) =>
      choiceFields.some((key) => {
        const value = field.data[key]
        return (
          value !== undefined && value !== null && (typeof value !== 'string' || !!value.trim())
        )
      })
    )

export const uploadVideoValidator = vine.create({
  title: vine.string().trim().minLength(3).maxLength(120),
  synopsis: vine.string().trim().minLength(10).maxLength(2000),
  genre: vine.enum(videoGenres),
  video: vine.file({ size: '80mb', extnames: ['mp4'] }),
  choiceOneLabel: choiceText(120),
  choiceOneResult: choiceText(2000),
  choiceTwoLabel: choiceText(120),
  choiceTwoResult: choiceText(2000),
})

uploadVideoValidator.messagesProvider = new SimpleMessagesProvider(
  {
    'required': 'O campo {{ field }} é obrigatório.',
    'string': 'Preencha {{ field }} com um texto.',
    'minLength': 'Use pelo menos {{ min }} caracteres em {{ field }}.',
    'maxLength': 'Use no máximo {{ max }} caracteres em {{ field }}.',
    'enum': 'Selecione um dos gêneros disponíveis.',
    'file': 'Selecione um arquivo de vídeo MP4.',
    'file.size': 'O vídeo deve ter no máximo 80 MB.',
    'file.extname': 'Envie um vídeo no formato MP4.',
    // requiredWhen informa a regra "required"; por isso a mensagem é definida por campo.
    'choiceOneLabel.required': 'Para adicionar escolhas, preencha também o texto da escolha 1.',
    'choiceOneResult.required':
      'Para adicionar escolhas, preencha também o resultado da escolha 1.',
    'choiceTwoLabel.required': 'Para adicionar escolhas, preencha também o texto da escolha 2.',
    'choiceTwoResult.required':
      'Para adicionar escolhas, preencha também o resultado da escolha 2.',
  },
  {
    title: 'título',
    synopsis: 'sinopse',
    genre: 'gênero',
    video: 'arquivo de vídeo',
    choiceOneLabel: 'o texto da escolha 1',
    choiceOneResult: 'o resultado da escolha 1',
    choiceTwoLabel: 'o texto da escolha 2',
    choiceTwoResult: 'o resultado da escolha 2',
  }
)
