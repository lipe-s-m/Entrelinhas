/** Editor de escolhas: o campo de final em texto só aparece quando o destino é "Final em texto". */
const sceneChoicesForm = document.querySelector('[data-scene-choices]')

if (sceneChoicesForm) {
  for (const group of sceneChoicesForm.querySelectorAll('[data-choice-group]')) {
    const target = group.querySelector('[data-choice-target]')
    const resultField = group.querySelector('[data-choice-result]')
    const result = resultField.querySelector('textarea')

    const sync = () => {
      const endsInText = target.value === 'texto'
      resultField.hidden = !endsInText
      result.required = endsInText
    }
    target.addEventListener('change', sync)
    sync()
  }
}
