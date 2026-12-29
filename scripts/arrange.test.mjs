import assert from 'node:assert/strict'
import { test } from 'node:test'
import { arrange } from '../src/data/arrange.js'

test('dishes follow their order number, and new ones come last', () => {
  const files = {
    '20270102-120000.json': { id: 'newer', order: null },
    '20270101-120000.json': { id: 'new' },
    'b.json': { id: 'second', order: 10 },
    'c.json': { id: 'first', order: 0 },
  }
  assert.deepEqual(arrange(files).map((dish) => dish.id), ['first', 'second', 'new', 'newer'])
})

test('a copy never takes the id of the dish it was made from', () => {
  const files = { '20270101-120000.json': { id: 'x', order: 10 }, 'zinger.json': { id: 'x', order: 10 } }
  assert.deepEqual(arrange(files).map((dish) => dish.id), ['x', '20270101-120000.json'])
})
