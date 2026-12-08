/** Melhoria progressiva: o POST multipart também funciona sem JavaScript. */
const uploadForm = document.querySelector('[data-video-upload]')

if (uploadForm) {
  const fileInput = uploadForm.querySelector('[data-video-file]')
  const status = uploadForm.querySelector('[data-file-status]')
  const previewContainer = uploadForm.querySelector('[data-upload-preview]')
  const preview = uploadForm.querySelector('[data-video-preview]')
  const submitButton = uploadForm.querySelector('[data-upload-submit]')
  const submitLabel = submitButton.querySelector('span')
  // O mesmo script serve ao envio, à nova cena e à edição de cena: os textos vêm da página.
  const idleLabel = submitLabel.textContent
  const busyLabel = submitButton.dataset.busyLabel || 'Enviando vídeo…'
  const emptyStatus = status.textContent.trim()
  let previewUrl

  const choiceFields = [...uploadForm.querySelectorAll('[data-choice-text]')]
  const validateChoices = () => {
    const hasChoices = choiceFields.some((field) => field.value.trim())
    choiceFields.forEach((field) => {
      field.setCustomValidity(
        hasChoices && !field.value.trim()
          ? 'Preencha as duas escolhas e seus resultados, ou deixe os quatro campos vazios.'
          : ''
      )
    })
  }
  choiceFields.forEach((field) => field.addEventListener('input', validateChoices))
  validateChoices()

  fileInput.addEventListener('change', () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    preview.removeAttribute('src')
    previewContainer.hidden = true
    fileInput.setCustomValidity('')
    const file = fileInput.files[0]
    if (!file) {
      status.textContent = emptyStatus
      return
    }
    if (!file.name.toLowerCase().endsWith('.mp4') || file.size > 80 * 1024 * 1024) {
      const message =
        file.size > 80 * 1024 * 1024
          ? 'Selecione um vídeo de até 80 MB.'
          : 'Selecione um arquivo MP4.'
      fileInput.setCustomValidity(message)
      status.textContent = message
      return
    }
    status.textContent = `${file.name} · ${(file.size / (1024 * 1024)).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} MB`
    previewUrl = URL.createObjectURL(file)
    preview.src = previewUrl
    previewContainer.hidden = false
  })

  uploadForm.addEventListener('submit', (event) => {
    if (submitButton.disabled) {
      event.preventDefault()
      return
    }
    submitButton.disabled = true
    submitLabel.textContent = busyLabel
  })
  window.addEventListener('pageshow', () => {
    submitButton.disabled = false
    submitLabel.textContent = idleLabel
  })
  window.addEventListener('pagehide', () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
  })
}
