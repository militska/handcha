import test from 'node:test'
import assert from 'node:assert/strict'
import { createSequence, headPose } from '../src/recognition/sequence.js'

test('head direction accounts for mirrored preview', () => {
  for (const [degrees, expected] of [[0, 'center'], [15, 'between'], [25, 'left'], [-25, 'right']]) {
    const angle = degrees * Math.PI / 180
    const data = { 8: Math.sin(angle), 10: Math.cos(angle) }
    assert.equal(headPose({ faceLandmarks: [[]], facialTransformationMatrixes: [{ data }] }), expected)
  }
  assert.equal(headPose({ faceLandmarks: [] }), 'missing')
  assert.equal(headPose({ faceLandmarks: [[], []] }), 'multiple')
})

function sequence(t) {
  t.mock.method(Math, 'random', () => 0.99)
  return createSequence()
}

const victory = { categoryName: 'Victory', score: 0.9 }

test('requires simultaneous gesture and pose for four steps', t => {
  const update = sequence(t)
  let now = 0
  for (const [categoryName, pose] of [
    ['Victory', 'center'], ['Thumb_Up', 'right'],
    ['Thumb_Down', 'center'], ['Pointing_Up', 'left'],
  ]) {
    const guess = { categoryName, score: 0.9 }
    for (const wrong of ['between', 'between', 'between', 'multiple', 'missing']) {
      assert.equal(update(now += 250, guess, wrong).progress, 0)
    }
    assert.equal(update(now += 250, guess, pose).progress, 0)
    assert.equal(update(now += 250, guess, pose).progress, 250)
    assert.equal(update(now += 250, guess, pose).done, pose === 'left')
  }
})

test('brief loss breaks hold, sustained loss restarts sequence', t => {
  const update = sequence(t)
  for (const time of [0, 250]) update(time, victory, 'center')
  update(350, victory, 'missing')
  assert.equal(update(500, victory, 'center').progress, 0)
  update(750, victory, 'center')
  assert.equal(update(1000, victory, 'center').step, 2)
  assert.equal(update(1100, victory, 'missing').step, 2)
  assert.equal(update(2000, victory, 'center').step, 2)
  update(2100, victory, 'multiple')
  assert.equal(update(3600, victory, 'multiple').step, 1)
})
