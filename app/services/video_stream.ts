import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import path from 'node:path'
import type { HttpContext } from '@adonisjs/core/http'
import type Video from '#models/video'
import { videoStorageDirectory } from '#services/video_storage'

/** Compartilha a reprodução entre o catálogo público e a confirmação do autor. */
export async function streamVideo(
  video: Video,
  { request, response }: Pick<HttpContext, 'request' | 'response'>
) {
  const filePath = path.join(videoStorageDirectory(), video.fileName)
  const file = await stat(filePath).catch((error: NodeJS.ErrnoException) => {
    if (error.code === 'ENOENT') return null
    throw error
  })
  if (!file) return response.status(404).send('Arquivo de vídeo não encontrado.')

  const size = file.size
  response.header('Content-Type', 'video/mp4')
  response.header('Content-Disposition', 'inline')
  response.header('Cache-Control', 'private, no-store')
  response.header('Accept-Ranges', 'bytes')

  const rangeHeader = request.header('range')
  if (!rangeHeader) return response.download(filePath, false)

  const range = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader)
  let start = 0
  let end = size - 1
  if (!range || (!range[1] && !range[2])) {
    return response
      .status(416)
      .header('Content-Range', `bytes */${size}`)
      .send('Intervalo inválido.')
  }
  if (!range[1]) {
    const suffix = Number(range[2])
    if (!Number.isSafeInteger(suffix) || suffix <= 0) start = size
    else start = Math.max(0, size - suffix)
  } else {
    start = Number(range[1])
    if (range[2]) end = Math.min(Number(range[2]), size - 1)
  }
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start >= size || start > end) {
    return response
      .status(416)
      .header('Content-Range', `bytes */${size}`)
      .send('Intervalo inválido.')
  }
  response.status(206)
  response.header('Content-Range', `bytes ${start}-${end}/${size}`)
  response.header('Content-Length', String(end - start + 1))
  return response.stream(createReadStream(filePath, { start, end }))
}
