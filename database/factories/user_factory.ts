import factory from '@adonisjs/lucid/factories'
import User from '#models/user'

/** Contas fictícias para testes e para popular o banco local. */
export const UserFactory = factory
  .define(User, ({ faker }) => ({
    fullName: faker.person.fullName(),
    email: `${faker.internet.username().toLowerCase()}.${faker.string.alphanumeric(6)}@exemplo.test`,
    password: faker.internet.password({ length: 16 }),
  }))
  .state('admin', (user) => {
    user.isAdmin = true
  })
  .build()
