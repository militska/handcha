const base = document.createElement('canvas')
base.width = 800
base.height = 700
const c = base.getContext('2d')
c.scale(2, 2)
function oval(x, y, w, h, colors, angle = 0) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(w, h)
  const g = c.createRadialGradient(-0.36, -0.53, 0.05, 0, 0, 1.05)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  c.fillStyle = g
  c.beginPath()
  c.arc(0, 0, 1, 0, Math.PI * 2)
  c.fill()
  c.restore()
}
// Render the translucent body once. Only the eyes move with the hand.
const body = new Path2D(`
 M 174 44 Q 200 -10 226 44
 C 257 111 260 114 331 149
 Q 386 175 331 201
 C 260 236 257 239 226 306
 Q 200 360 174 306
 C 143 239 140 236 69 201
 Q 14 175 69 149
 C 140 114 143 111 174 44 Z`)
c.save()
c.translate(200, 175)
c.rotate(0.12)
c.translate(-200, -175)
const glass = c.createLinearGradient(150, 28, 230, 322)
glass.addColorStop(0, '#ebfff2')
glass.addColorStop(0.32, '#92ffdb')
glass.addColorStop(0.57, '#58e9da')
glass.addColorStop(0.86, '#6489ec')
glass.addColorStop(1, '#d6baff')
c.fillStyle = glass
c.shadowColor = '#4deccc55'
c.shadowBlur = 38
c.fill(body)
c.shadowBlur = 0
c.clip(body)
oval(176, 136, 125, 140, ['#d7ffe4', '#88ffcf88', '#74ffdc00'])
oval(65, 177, 66, 52, ['#f8ffed', '#a7fff800'])
oval(342, 175, 68, 54, ['#cfffee', '#83fffa00'])
oval(208, 304, 65, 62, ['#aea3ff', '#b698ff00'])
c.strokeStyle = '#edfaff55'
c.lineWidth = 9
c.stroke(body)
c.strokeStyle = '#edfffc'
c.lineWidth = 2
c.stroke(body)
oval(188, 54, 8, 18, ['white', '#ffffff24'], 0.44)
oval(176, 79, 4, 5, ['white', '#ffffff55'])
oval(84, 159, 18, 4, ['white', '#ffffff00'], -0.48)
c.restore()
export function createFace(canvas) {
  const ctx = canvas.getContext('2d')
  ctx.scale(2, 2)
  function face(x = 0, y = 0, mood = '') {
    ctx.clearRect(0, 0, 400, 350)
    ctx.drawImage(base, 0, 0, 400, 350)
    for (const d of [-1, 1]) {
      ctx.save()
      ctx.translate(200 + d * 25 + x * 17, 175 + y * 15)
      ctx.scale(d, 1)
      ctx.fillStyle = ctx.strokeStyle = '#162044'
      ctx.lineCap = 'round'
      ctx.lineWidth = 10
      ctx.beginPath()
      if (mood === 'happy') {
        ctx.moveTo(-14, 2)
        ctx.quadraticCurveTo(0, -22, 14, 2)
        ctx.stroke()
      } else if (mood === 'sad') {
        // Mirrored brows rise toward the centre, above large watery eyes.
        ctx.lineWidth = 6
        ctx.moveTo(-13, -27)
        ctx.quadraticCurveTo(-4, -16, 15, -15)
        ctx.stroke()
        ctx.beginPath()
        ctx.ellipse(0, 6, 15, 18, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#86caff'
        ctx.beginPath()
        ctx.ellipse(0, 17, 10, 4, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = 'white'
        ctx.beginPath()
        ctx.arc(-5, 1, 5, 0, Math.PI * 2)
        ctx.arc(6, 8, 2.5, 0, Math.PI * 2)
        ctx.fill()
      } else {
        ctx.ellipse(0, 0, 10, 21, mood === 'oops' ? -0.4 : 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#fffd'
        ctx.beginPath()
        ctx.arc(-3, -10, 3, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
    }
  }
  face()
  return face
}
