import test from 'node:test'
import assert from 'node:assert/strict'
import * as lib from '../components/shoubian-extend/logic.js'
const o = {
  id: 'AA',
  type: 'daily',
  rooms: 1,
  checkedIn: true,
  paid: true,
  no: '508',
  end: '2026-12-31',
  deposit: 20000,
}
const stock = {
  '2026-12-31': { price: 32800, left: 2, original: true },
  '2027-01-01': { price: 38800, left: 1, original: false },
}
test('从原离店日续，不重收押金', () => {
  const q = lib.extendQuote(o, stock, 1)
  assert.equal(q.total, 32800)
  assert.equal(q.end, '2027-01-01')
})
test('房型还有余量，原房已占仍拒', () => assert.match(lib.extendQuote(o, stock, 2).why, /508/))
test('未排房要开开关，按房型余量核对', () => {
  assert.equal(lib.extendQuote({ ...o, no: '' }, stock, 2).ok, false)
  assert.equal(lib.extendQuote({ ...o, no: '', allowUnassigned: true }, stock, 2).total, 71600)
})
test('已付待处理不改离店日', () => {
  const q = { ...lib.extendQuote(o, stock, 1), orderId: o.id }
  assert.equal(lib.finish(o, stock, q).state, 'confirmed')
  const result = lib.finish(o, stock, { ...q, total: 100 })
  assert.equal(result.state, 'review')
  assert.equal(result.end, o.end)
})
test('多间和退款中不接单', () => {
  for (const bad of [
    { rooms: 2 },
    { refunding: true },
    { expired: true },
    { paid: false },
    { type: 'hourly' },
  ])
    assert(lib.eligible({ ...o, ...bad }))
})
