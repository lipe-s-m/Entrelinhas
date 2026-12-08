/**
 * Melhoria progressiva do player: as escolhas aparecem quando o vídeo termina.
 * Sem JavaScript, ou se o vídeo falhar, elas continuam visíveis desde o início.
 */
const player = document.querySelector('[data-story-player]')
const choices = document.querySelector('[data-story-choices]')
const alreadyChose = new URLSearchParams(window.location.search).has('caminho')

if (player && choices && !alreadyChose) {
  const reveal = () => {
    choices.hidden = false
    skip.remove()
    choices.querySelector('.decision-button')?.focus({ preventScroll: true })
    choices.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }

  const skip = document.createElement('button')
  skip.type = 'button'
  skip.className = 'text-link story-skip'
  skip.textContent = 'Pular para as escolhas'
  skip.addEventListener('click', reveal)

  choices.hidden = true
  choices.before(skip)
  player.addEventListener('ended', reveal)
  player.addEventListener('error', reveal)
}
