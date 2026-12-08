/** Melhoria progressiva: o servidor repete estas regras com o VineJS. */
const profileForm = document.querySelector('[data-profile-form]')

if (profileForm) {
  const [currentPassword, newPassword, confirmation] =
    profileForm.querySelectorAll('[data-password-field]')

  const validatePasswords = () => {
    const changing = [currentPassword, newPassword, confirmation].some((field) => field.value)
    currentPassword.setCustomValidity(
      changing && !currentPassword.value ? 'Informe a senha atual para trocar a senha.' : ''
    )
    newPassword.setCustomValidity(
      changing && !newPassword.value ? 'Informe a nova senha ou limpe os campos de senha.' : ''
    )
    confirmation.setCustomValidity(
      changing && confirmation.value !== newPassword.value
        ? 'A confirmação não confere com a nova senha.'
        : ''
    )
  }

  ;[currentPassword, newPassword, confirmation].forEach((field) =>
    field.addEventListener('input', validatePasswords)
  )
  validatePasswords()
}
