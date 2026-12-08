import { randomUUID } from 'node:crypto'
import { mkdir, unlink } from 'node:fs/promises'
import path from 'node:path'
import type { MultipartFile } from '@adonisjs/core/bodyparser'
import { videoStorageDirectory } from '#services/video_storage'

/** Guarda o MP4 com um nome aleatório e devolve os dados que vão para o banco. */
export async function storeVideoFile(file: MultipartFile) {
  const fileName = `${randomUUID()}.mp4`
  const directory = videoStorageDirectory()
  await mkdir(directory, { recursive: true })
  await file.move(directory, { name: fileName })
  if (!file.fileName) throw new Error('Não foi possível armazenar o vídeo.')
  return {
    fileName,
    originalName: path.basename(file.clientName).slice(0, 255),
    fileSize: file.size,
  }
}

/** Apaga o MP4; um arquivo que já não existe não é erro. */
export async function removeVideoFile(fileName: string) {
  await unlink(path.join(videoStorageDirectory(), fileName)).catch((error) => {
    if (error.code !== 'ENOENT') throw error
  })
}
