// Cache the illustration so camera frames only need to redraw the expression.
const base = document.createElement('canvas')
base.width = 800
base.height = 700
const c = base.getContext('2d')
c.scale(2, 2)

function gradient(top, bottom, ...colors) {
  const paint = c.createLinearGradient(0, top, 0, bottom)
  colors.forEach((color, i) => paint.addColorStop(i / (colors.length - 1), color))
  return paint
}

const ink = '#162448'
function shape(path, paint, outline = ink, width = 6) {
  const p = new Path2D(path)
  c.fillStyle = paint
  c.fill(p)
  if (outline) {
    c.strokeStyle = outline
    c.lineWidth = width
    c.lineJoin = 'round'
    c.stroke(p)
  }
}

function dot(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI)
  ctx.fill()
}

const mint = gradient(64, 247, '#caffda', '#77f6d5', '#36c8c2')
const fin = gradient(32, 194, '#ffb284', '#ff7991', '#ce65ae')
const suit = gradient(220, 320, '#52e7c7', '#2299ae')

// Tail, feet and belly
shape('M226 288 Q293 296 312 261 C353 186 395 255 340 296 Q300 329 229 309Z', suit)
shape('M311 265 C319 233 337 210 362 211 Q357 228 364 243 Q336 234 311 265Z', '#ff8c98')
for (const d of [-1, 1]) {
  c.save()
  c.translate(200, 0)
  c.scale(d, 1)
  shape('M18 290 Q75 272 70 312 C69 342 20 342 18 315Z', '#42c8bb')
  c.restore()
}
shape('M143 211 C103 303 147 317 200 317 C265 318 291 287 251 211Z', suit)
dot(c, 200, 280, 38, 30, '#ceffdc')
for (const d of [-1, 1]) {
  c.save()
  c.translate(200, 0)
  c.scale(d, 1)
  shape('M48 233 C97 228 112 296 80 290 Q56 284 48 260Z', suit)
  c.restore()
}

// Three coral gill branches on each side of the head.
for (const d of [-1, 1]) {
  c.save()
  c.translate(200, 0)
  c.scale(d, 1)
  shape(`M83 106 C85 86 94 24 126 28 C158 32 138 80 123 103
    C148 81 177 66 188 88 C201 116 163 127 139 135
    C180 134 195 166 172 179 Q150 194 103 168Z`, fin)
  shape('M112 83 Q116 37 131 42 Q138 48 112 83', '#ffdfb9', null)
  shape('M146 108 Q171 82 177 93 Q181 100 146 108', '#ffd3af', null)
  c.restore()
}

shape(`M72 162 C72 97 128 63 200 63 C272 63 328 97 328 162
  C351 224 283 251 200 251 C117 251 49 224 72 162Z`, mint, ink, 7)
shape('M101 125 C109 97 148 77 179 78 Q193 81 178 88 Q128 94 101 125', '#f1ffe4', null)
for (const d of [-1, 1]) {
  dot(c, 200 + d * 85, 192, 21, 11, '#ff9494')
  dot(c, 196 + d * 85, 189, 7, 3, '#ffd3b5')
  dot(c, 200 + d * 18, 105, 5, 5, '#32bfae')
}
dot(c, 200, 99, 7, 7, '#32bfae')

export function createFace(canvas) {
  const ctx = canvas.getContext('2d')
  ctx.setTransform(canvas.width / 400, 0, 0, canvas.height / 350, 0, 0)
  ctx.imageSmoothingQuality = 'high'
  ctx.lineCap = 'round'
  ctx.strokeStyle = ink
  function face(x = 0, y = 0, mood = '') {
    ctx.clearRect(0, 0, 400, 350)
    ctx.drawImage(base, 0, 0, 400, 350)
    ctx.save()
    ctx.translate(200 + 13 * x, 159 + 10 * y)
    for (const d of [-1, 1]) {
      const eye = d * 53
      if (mood === 'happy') {
        ctx.lineWidth = 10
        ctx.beginPath()
        ctx.moveTo(eye - 15, 3)
        ctx.quadraticCurveTo(eye, -22, eye + 15, 3)
        ctx.stroke()
      } else {
        dot(ctx, eye, 0, 17, mood === 'oops' ? 17 : 22, ink)
        dot(ctx, eye - 5, -8, 6, 6, 'white')
        dot(ctx, eye + 6, 7, 3, 3, '#87dcff')
      }
    }
    ctx.lineWidth = 6
    if (mood === 'oops') dot(ctx, 0, 21, 8, 10, ink)
    else if (mood === 'happy') {
      ctx.fillStyle = ink
      ctx.fill(new Path2D('M-21 12 Q0 17 21 12 C17 46 -17 46 -21 12'))
      dot(ctx, 0, 31, 11, 5, '#ff8898')
    } else ctx.stroke(new Path2D('M-20 15 Q-12 29 0 17 Q12 29 20 15'))
    ctx.restore()
  }
  face()
  return face
}
