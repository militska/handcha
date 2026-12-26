const prompts = {
  Victory: 'Покажи два пальца ✌️',
  Thumb_Up: 'Большой палец вверх 👍',
  Thumb_Down: 'Большой палец вниз 👎',
  Pointing_Up: 'Указательный палец вверх ☝️',
  Open_Palm: 'Раскрой ладонь 🖐️',
  Closed_Fist: 'Сожми кулак ✊'
}

export const holdTime = 650
const stepCount = 4

export function createSequence() {
  const pool = Object.keys(prompts)
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = pool[i]
    pool[i] = pool[j]
    pool[j] = temp
  }
  const order = pool.slice(0, stepCount)

  let index = 0
  let previousTime = -Infinity
  let lastGesture = null
  let since = 0
  let acceptedAt = -Infinity

  return function update(now, guess) {
    const gesture = guess?.score >= 0.65 && guess.categoryName !== 'None'
      ? guess.categoryName : null
    if (gesture !== lastGesture || now - previousTime > 350) since = now
    previousTime = now
    lastGesture = gesture

    const duration = now - since
    const match = gesture && gesture === order[index]
    const accepted = match && duration >= holdTime
    if (accepted) {
      index++
      acceptedAt = now
    }
    // Give the user time to change poses after each correct gesture.
    const celebrating = now - acceptedAt < 450
    const wrong = gesture && !match && duration >= 400 && now - acceptedAt >= 1000
    return {
      step: index + 1,
      total: order.length,
      done: index === order.length,
      prompt: prompts[order[index]],
      progress: match && !accepted ? duration : 0,
      mood: celebrating || match ? 'happy' : wrong ? 'sad' : '',
      hint: match && !accepted ? 'Вот так, задержи жест!'
        : celebrating ? 'Отлично! Покажи следующий жест'
        : wrong ? 'Почти! Попробуй ещё раз'
        : 'Держи руку целиком в кадре'
    }
  }
}
