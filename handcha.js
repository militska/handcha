import { createSequence, headPose, holdTime } from './sequence.js'
import { createFace } from './emmy.js'
import template from './widget.html?raw'
import styles from './widget.css?inline'

class Handcha extends HTMLElement {
  #verified = false
  get verified() {
    return this.#verified
  }
  connectedCallback() {
    const root = this.shadowRoot || this.attachShadow({ mode: 'open' })
    root.innerHTML = '<style>' + styles + '</style>' + template
    const $ = (selector) => root.querySelector(selector)
    const modal = $('dialog')
    const face = createFace($('#stage canvas'))
    const badge = createFace($('#brand canvas'))
    const controller = new AbortController()
    const { signal } = controller
    const setVerified = (value) => {
      this.#verified = value
      $('#open').disabled = value
      $('#status').textContent = value ? 'Проверка пройдена' : 'Я не робот'
      $('#box').textContent = value ? '✓' : ''
      badge(0, 0, value ? 'happy' : '')
      this.dispatchEvent(new Event('change', { bubbles: true }))
    }
    const video = $('video'),
      progress = $('progress')
    progress.max = holdTime
    const tag = $('#tag')
    const remaining = $('#remaining')
    const defaultTag = tag.textContent
    let model,
      session = 0,
      frame

    const reset = () => {
      cancel()
      modal.close()
      setVerified(false)
    }
    this.reset = reset
    this.cleanup = () => {
      controller.abort()
      reset()
      model?.then((m) => m.close()).catch(() => {})
    }
    $('#open').onclick = () => {
      $('#prompt').textContent = 'Четыре шага с Эмми'
      $('#hint').textContent =
        'Держи лицо и руку в кадре. Показывай жесты и поворачивай голову по подсказкам.'
      $('#start span').textContent = 'Включить камеру'
      face()
      modal.showModal()
      $('#start').focus()
    }
    $('#close').onclick = reset
    modal.oncancel = (e) => {
      e.preventDefault()
      reset()
    }
    function finish(title, hint, success = false) {
      tag.textContent = defaultTag
      remaining.hidden = true
      session++
      cancelAnimationFrame(frame)
      video.srcObject?.getTracks().forEach((t) => t.stop())
      video.srcObject = null
      video.hidden = progress.hidden = $('#stop').hidden = true
      $('#start').hidden = false
      $('#start span').textContent = success ? 'Ещё раз' : 'Попробовать снова'
      $('#prompt').textContent = title
      $('#hint').textContent = hint
      face(0, 0, success ? 'happy' : 'oops')
      if (success) {
        modal.close()
        setVerified(true)
      }
    }
    function cancel() {
      finish('Проверка остановлена', 'Можно начать заново в любой момент.')
    }

    $('#stop').onclick = reset
    window.addEventListener('pagehide', reset, { signal })
    document.addEventListener(
      'visibilitychange',
      () => {
        if (document.hidden && modal.open) reset()
      },
      { signal },
    )
    async function load() {
      const { FilesetResolver, GestureRecognizer, FaceLandmarker } =
        await import('@mediapipe/tasks-vision')
      const files = await FilesetResolver.forVisionTasks(
        new URL(/* @vite-ignore */ 'wasm', import.meta.url).href,
      )
      const hands = await GestureRecognizer.createFromOptions(files, {
        baseOptions: {
          modelAssetPath: new URL(/* @vite-ignore */ 'gesture.task', import.meta.url).href,
        },
        runningMode: 'VIDEO',
      })
      try {
        const faces = await FaceLandmarker.createFromOptions(files, {
          baseOptions: {
            modelAssetPath: new URL(/* @vite-ignore */ 'face_landmarker.task', import.meta.url).href,
          },
          runningMode: 'VIDEO',
          numFaces: 2,
          outputFaceBlendshapes: false,
          outputFacialTransformationMatrixes: true,
        })
        return { hands, faces, close() { hands.close(); faces.close() } }
      } catch (error) {
        hands.close()
        throw error
      }
    }
    $('#start').onclick = async () => {
      const id = ++session
      $('#start').hidden = true
      $('#stop').hidden = false
      $('#prompt').textContent = 'Жду камеру…'
      $('#hint').textContent = 'Разреши доступ к камере в браузере.'
      face()
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user' },
          audio: false,
        })
        if (id !== session) return stream.getTracks().forEach((t) => t.stop())
        video.srcObject = stream
        stream.getVideoTracks()[0].onended = () => {
          if (id === session) cancel()
        }
        video.hidden = false
        await video.play()
        if (id !== session) return
        $('#prompt').textContent = 'Готовлюсь…'
        $('#hint').textContent = 'Загружаю модели распознавания.'
        model ??= load().catch((error) => {
          model = null
          throw error
        })
        const { hands, faces } = await model
        if (id !== session) return
        const update = createSequence()
        function render(state, hand) {
          if (state.done) {
            finish(
              'Получилось!',
              'Все четыре шага пройдены. Камера выключена.',
              true,
            )
            return
          }
          const label = `ШАГ ${state.step} ИЗ ${state.total}`
          if (tag.textContent !== label) {
            tag.textContent = label
            const left = state.total - state.step + 1
            remaining.textContent = left === 1 ? 'Остался 1 шаг' : `Осталось ${left} шага`
            remaining.hidden = false
          }
          if ($('#prompt').textContent !== state.prompt)
            $('#prompt').textContent = state.prompt
          if ($('#hint').textContent !== state.hint)
            $('#hint').textContent = state.hint
          progress.value = state.progress
          face(hand ? 1 - 2 * hand.x : 0, hand ? 2 * hand.y - 1 : 0, state.mood)
        }
        progress.hidden = false
        render(update(performance.now()))
        let last = -1,
          previous = 0
        function tick(now) {
          if (id !== session) return
          frame = requestAnimationFrame(tick)
          if (
            video.readyState < 2 ||
            video.currentTime === last ||
            now - previous < 65
          )
            return
          last = video.currentTime
          try {
            const pose = headPose(faces.detectForVideo(video, now))
            if (pose === 'missing' || pose === 'multiple') {
              previous = now
              render(update(now, null, pose))
              return
            }
            const result = hands.recognizeForVideo(video, now)
            const hand = result.landmarks[0]?.[9],
              guess = result.gestures[0]?.[0]
            previous = now
            render(update(now, guess, pose), hand)
          } catch {
            finish(
              'Ошибка распознавания',
              'Перезагрузи страницу и повтори попытку.',
            )
          }
        }
        frame = requestAnimationFrame(tick)
      } catch (error) {
        if (id === session)
          finish(
            video.srcObject
              ? 'Не удалось запустить проверку'
              : 'Камера недоступна',
            error.name === 'NotAllowedError'
              ? 'Разреши доступ к камере в настройках сайта.'
              : 'Проверь камеру и попробуй снова.',
          )
      }
    }
  }
  disconnectedCallback() {
    this.cleanup()
  }
}
customElements.define('handcha-captcha', Handcha)
