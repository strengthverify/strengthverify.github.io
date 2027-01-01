import assert from 'node:assert/strict'
import test from 'node:test'
import { modelScale } from './app/modelScale.mjs'

const desktop = {
  width: 1920, height: 1080, viewportWidth: 1920, devicePixelRatio: 1, featured: true,
}

test('featured scenes support UHD at both 1080p and 4K layout sizes', () => {
  assert.equal(modelScale(desktop), 2)
  assert.equal(modelScale({ ...desktop, width: 3840, height: 2160 }), 1)
})

test('secondary scenes use a smaller pixel budget', () => {
  assert.equal(modelScale({ ...desktop, featured: false, devicePixelRatio: 2 }), 4 / 3)
})

test('the mobile budget applies below 768 CSS pixels', () => {
  const portrait = { ...desktop, width: 720, height: 1280, devicePixelRatio: 3 }
  assert.equal(modelScale({ ...portrait, viewportWidth: 767 }), 1.5)
  assert.equal(modelScale({ ...portrait, viewportWidth: 767, featured: false }), 1)
  assert.equal(modelScale({ ...portrait, viewportWidth: 768 }), 2)
})

test('ultrawide and rotated displays respect the dimension limit', () => {
  for (const [width, height] of [[8192, 400], [400, 8192]]) {
    assert.equal(modelScale({ ...desktop, width, height }), 0.5)
  }
})

test('a hidden canvas still gets a finite scale', () => {
  assert.equal(modelScale({ ...desktop, width: 0, height: 0 }), 2)
})

test('small high-density phones cap canvas costs', () => {
  const phone = { width:390, height:500, viewportWidth:390, devicePixelRatio:3 }
  assert.equal(modelScale({...phone, featured:true}),1.5)
  assert.equal(modelScale({...phone, featured:false}),1.25)
})
