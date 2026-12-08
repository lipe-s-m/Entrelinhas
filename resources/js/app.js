import Alpine from 'alpinejs'
import './video_upload.js'
import './profile_form.js'
import './confirm_action.js'
import './story_player.js'
import './scene_choices.js'

Alpine.data('alert', function () {
  return {
    isVisible: false,
    dismiss() {
      this.isVisible = false
    },
    init() {
      setTimeout(() => {
        this.isVisible = true
      }, 80)
      setTimeout(() => {
        this.dismiss()
      }, 5000)
    },
  }
})

Alpine.start()
