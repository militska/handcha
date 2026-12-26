const prompts = {
  Victory: 'Покажи два пальца ✌️',
  Thumb_Up: 'Большой палец вверх 👍',
  Thumb_Down: 'Большой палец вниз 👎',
  Pointing_Up: 'Указательный палец вверх ☝️',
  Open_Palm: 'Раскрой ладонь 🖐️',
  Closed_Fist: 'Сожми кулак ✊'
}

export const holdTime = 500
const directions = {
  center: 'Смотри прямо',
  left: '← Поверни голову влево',
  right: 'Поверни голову вправо →',
}

export function headPose(result) {
  if (result.faceLandmarks.length !== 1)
    return result.faceLandmarks.length ? 'multiple' : 'missing'
  const matrix = result.facialTransformationMatrixes[0]?.data
  if (!matrix) return 'missing'
  // Local forward axis in the column-major transform. Only the preview is mirrored.
  const yaw = Math.atan2(matrix[8], matrix[10]) * 180 / Math.PI
  if (Math.abs(yaw) <= 12) return 'center'
  if (yaw >= 18) return 'left'
  if (yaw <= -18) return 'right'
  return 'between'
}

export function createSequence() {
  const pool = Object.keys(prompts)
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = pool[i]
    pool[i] = pool[j]
    pool[j] = temp
  }
  const turns = Math.random() < 0.5 ? ['left', 'right'] : ['right', 'left']
  const poses = ['center', turns[0], 'center', turns[1]]
  const order = pool.slice(0, poses.length)

  let index = 0
  let previousTime = -Infinity
  let lastGesture = null
  let since = 0
  let lostSince = null

  return function update(now, guess, pose = 'missing') {
    const absent = pose === 'missing' || pose === 'multiple'
    if (absent) lostSince ??= now
    if (lostSince !== null && now - lostSince >= 1500) index = 0
    if (!absent) lostSince = null

    const gesture = pose === poses[index] && guess?.score >= 0.65
      ? guess.categoryName : null
    if (gesture !== lastGesture || now - previousTime > 350) since = now
    previousTime = now
    lastGesture = gesture

    const match = gesture === order[index]
    const progress = match ? now - since : 0
    if (progress >= holdTime) {
      index++
      lastGesture = null
      if (index === order.length) return { done: true }
    }
    const holding = match && progress < holdTime
    return {
      step: index + 1,
      total: order.length,
      done: false,
      prompt: prompts[order[index]],
      progress: holding ? progress : 0,
      mood: match ? 'happy' : '',
      hint: pose === 'multiple' ? 'В кадре должно быть только одно лицо'
        : absent ? 'Покажи лицо в камеру'
        : holding ? 'Вот так, замри на полсекунды!'
        : directions[poses[index]],
    }
  }
}
