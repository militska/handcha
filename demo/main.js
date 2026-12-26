import '../src/widget/handcha.js'
import { createFace } from '../src/mascot/emmy.js'
import '@fontsource-variable/nunito'
const $ = (selector) => document.querySelector(selector)
const themeButton = $('#theme')
const root = document.documentElement
function syncThemeButton() {
  const dark = root.dataset.theme === 'dark'
  themeButton.setAttribute('aria-pressed', String(dark))
  themeButton.title = dark ? 'Включить светлую тему' : 'Включить тёмную тему'
}
syncThemeButton()
themeButton.onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
  syncThemeButton()
  try {
    localStorage.setItem('handcha.theme', root.dataset.theme)
  } catch {
    /* The theme still works in this tab. */
  }
}

$('#help').onclick = () => $('dialog').showModal()
const face = createFace($('#art canvas'))

for (const [x, y, size] of [
  [12, 28, 30],
  [20, 70, 16],
  [84, 12, 19],
  [84, 58, 38],
  [6, 54, 9],
  [89, 36, 10],
  [29, 8, 8],
  [79, 85, 9],
]) {
  const bubble = document.createElement('b')
  bubble.style.cssText = 'left:' + x + '%;top:' + y + '%;font-size:' + size + 'px'
  $('#bubbles').append(bubble)
}
const widget = $('handcha-captcha')
const form = $('form')
widget.addEventListener('change', () => {
  form.querySelector('button').disabled = !widget.verified
  face(0, 0, widget.verified ? 'happy' : '')
})
form.onsubmit = (event) => {
  event.preventDefault()
  if (!widget.verified) return
  form.hidden = true
  $('#success').hidden = false
  $('#success h2').focus()
}
$('#again').onclick = () => {
  widget.reset()
  form.hidden = false
  $('#success').hidden = true
  $('#email').focus()
}
