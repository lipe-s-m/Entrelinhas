import vine, { SimpleMessagesProvider } from '@vinejs/vine'

/** Regras de e-mail e senha usadas no cadastro, no login e no perfil. */
const email = () => vine.string().email().maxLength(254)
const password = () => vine.string().minLength(8).maxLength(32)

/** Cadastro: o e-mail não pode estar em uso por outra conta. */
export const signupValidator = vine.create({
  fullName: vine.string().nullable(),
  email: email().unique({ table: 'users', column: 'email' }),
  password: password(),
  passwordConfirmation: password().sameAs('password'),
})

/** Login: só confere o formato; a senha é verificada pelo model User. */
export const loginValidator = vine.create({
  email: email(),
  password: vine.string(),
})

/**
 * Editar perfil: o e-mail continua único, ignorando a própria conta. A troca de
 * senha é opcional e exige a senha atual, conferida no controller com o hash salvo.
 */
export const updateProfileValidator = vine.withMetaData<{ userId: number }>().create({
  fullName: vine.string().trim().minLength(2).maxLength(100).nullable(),
  email: email().unique({
    table: 'users',
    column: 'email',
    filter: (db, _value, field) => {
      db.whereNot('id', field.meta.userId)
    },
  }),
  currentPassword: vine.string().optional().requiredIfExists('newPassword'),
  newPassword: password().optional(),
  newPasswordConfirmation: vine
    .string()
    .sameAs('newPassword')
    .optional()
    .requiredIfExists('newPassword'),
})

updateProfileValidator.messagesProvider = new SimpleMessagesProvider(
  {
    'required': 'O campo {{ field }} é obrigatório.',
    // requiredIfExists informa a regra "required"; a mensagem fica específica por campo.
    'currentPassword.required': 'Informe a senha atual para trocar a senha.',
    'newPasswordConfirmation.required': 'Confirme a nova senha.',
    'minLength': 'Use pelo menos {{ min }} caracteres em {{ field }}.',
    'maxLength': 'Use no máximo {{ max }} caracteres em {{ field }}.',
    'email': 'Informe um e-mail válido.',
    'database.unique': 'Este e-mail já está em uso por outra conta.',
    'sameAs': 'A confirmação não confere com a nova senha.',
  },
  {
    fullName: 'nome',
    email: 'e-mail',
    currentPassword: 'a senha atual',
    newPassword: 'a nova senha',
    newPasswordConfirmation: 'a confirmação da nova senha',
  }
)
