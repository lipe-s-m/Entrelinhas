import app from '@adonisjs/core/services/app'

// Arquivos reais ficam fora da pasta pública; o controller controla o acesso.
// Os testes usam outra pasta para não alterar os envios do usuário.
export function videoStorageDirectory() {
  return app.makePath(app.inTest ? 'tmp/test-uploads/videos' : 'storage/videos')
}
