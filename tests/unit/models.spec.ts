import { test } from '@japa/runner'
import User from '#models/user'
import Video from '#models/video'
import VideoChoice from '#models/video_choice'

function video(values: Partial<Video> = {}) {
  return new Video().merge({ userId: 1, fileSize: 0, rootVideoId: null, ...values })
}

test.group('Video: permissão de remoção', () => {
  test('o autor pode remover o próprio vídeo', ({ assert }) => {
    assert.isTrue(video({ userId: 1 }).canBeRemovedBy({ id: 1, isAdmin: false }))
  })

  test('outra pessoa não pode remover', ({ assert }) => {
    assert.isFalse(video({ userId: 1 }).canBeRemovedBy({ id: 2, isAdmin: false }))
  })

  test('um administrador pode remover qualquer vídeo', ({ assert }) => {
    assert.isTrue(video({ userId: 1 }).canBeRemovedBy({ id: 2, isAdmin: true }))
  })

  test('visitante sem login não pode remover', ({ assert }) => {
    assert.isFalse(video().canBeRemovedBy(null))
    assert.isFalse(video().canBeRemovedBy(undefined))
  })
})

test.group('Video: cenas e tamanho', () => {
  test('a cena inicial representa a história; as seguintes apontam para ela', ({ assert }) => {
    const opening = video({ id: 10, rootVideoId: null })
    const scene = video({ id: 11, rootVideoId: 10 })
    assert.isTrue(opening.isOpening)
    assert.equal(opening.storyId, 10)
    assert.isFalse(scene.isOpening)
    assert.equal(scene.storyId, 10)
  })

  test('uma escolha leva a outra cena ou termina em texto', ({ assert }) => {
    assert.isTrue(new VideoChoice().merge({ targetVideoId: 3, result: null }).leadsToScene)
    assert.isFalse(new VideoChoice().merge({ targetVideoId: null, result: 'Fim.' }).leadsToScene)
  })

  test('formata o tamanho do arquivo em MB no padrão brasileiro', ({ assert }) => {
    assert.equal(video({ fileSize: 5 * 1024 * 1024 }).sizeLabel, '5 MB')
    assert.equal(video({ fileSize: 1.5 * 1024 * 1024 }).sizeLabel, '1,5 MB')
  })
})

test.group('User: iniciais do avatar', () => {
  test('usa a primeira letra do nome e do sobrenome', ({ assert }) => {
    assert.equal(new User().merge({ fullName: 'ana souza', email: 'a@x.test' }).initials, 'AS')
  })

  test('com um só nome, usa as duas primeiras letras', ({ assert }) => {
    assert.equal(new User().merge({ fullName: 'Felipe', email: 'f@x.test' }).initials, 'FE')
  })

  test('sem nome, usa o e-mail', ({ assert }) => {
    assert.equal(new User().merge({ fullName: null, email: 'bruno@x.test' }).initials, 'BX')
  })
})
