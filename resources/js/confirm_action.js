/** Formulários com data-confirm (ex.: remover vídeo) pedem confirmação antes do envio. */
document.addEventListener('submit', (event) => {
  const message = event.target.dataset?.confirm
  if (message && !window.confirm(message)) event.preventDefault()
})
