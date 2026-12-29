import assert from 'node:assert/strict'
import { test } from 'node:test'
import { emptyCopied, fillEnglish } from './translate.mjs'

const offline = async () => {
  throw new Error('offline')
}
const dish = (ar, en = '', name = false) => ({ id: 'dish', text: { ar, en }, name })

test('known words need no translator', async () => {
  const meat = dish('لحمة، بصل، خس')
  await fillEnglish([meat], {}, offline)
  assert.equal(meat.text.en, 'Meat, onion, lettuce')
  const burger = dish('برغر', '', true)
  await fillEnglish([burger], {}, offline)
  assert.equal(burger.text.en, 'Burger')
})

test('amounts and other spellings are understood', async () => {
  const rice = dish('٢٥٠ غرام رز, أفوكادو، افوكادو')
  await fillEnglish([rice], {}, offline)
  assert.equal(rice.text.en, '250 g rice, avocado, avocado')
})

test("the menu's own wording wins over the word list once it is used twice", async () => {
  const added = dish('كبيس، ثوم')
  const old = (id, en) => ({ id, text: { ar: 'كبيس، ثوم', en } })
  await fillEnglish([old('a', 'House pickles, Aioli'), old('b', 'House pickles, Garlic'), added], {}, offline)
  assert.equal(added.text.en, 'House pickles, garlic')
})

test('a duplicated dish drops the English it was copied with, unless its Arabic is the same', () => {
  const entry = (file, ar, en) => ({ id: `${file} name`, file, text: { ar, en }, name: true })
  const original = entry('classic-burger.json', 'كلاسيك برغر', 'Classic Burger')
  const changed = entry('20270101-120000.json', 'برغر حار', 'Classic Burger')
  const same = entry('20270101-130000.json', 'كلاسيك برغر', 'Classic Burger')
  emptyCopied([original, changed, same], {})
  assert.deepEqual([original, changed, same].map(({ text }) => text.en), ['Classic Burger', '', 'Classic Burger'])
})

test('a comma inside a number is not a separator', async () => {
  const asked = []
  await fillEnglish([dish('بيبسي 1,5 لتر', '', true)], {}, async (phrase) => (asked.push(phrase), 'pepsi 1.5 liters'))
  assert.deepEqual(asked, ['بيبسي 1,5 لتر'])
})

test('a translator that is down is asked only once', async () => {
  let asked = 0
  const down = async () => {
    asked++
    throw new TypeError('fetch failed')
  }
  await fillEnglish([{ ...dish('كمأة'), id: 'a' }, { ...dish('زعفران'), id: 'b' }], {}, down)
  assert.equal(asked, 1)
})

test('an unknown phrase is asked for once, and a name gets capitals', async () => {
  let asked = 0
  const online = async () => (asked++, 'steak with truffle')
  const entries = [{ ...dish('ستيك بالكمأة', '', true), id: 'a' }, { ...dish('ستيك بالكمأة', '', true), id: 'b' }]
  await fillEnglish(entries, {}, online)
  assert.equal(entries[1].text.en, 'Steak with Truffle')
  assert.equal(asked, 1)
})

test('English a person typed or corrected stays', async () => {
  const typed = dish('لحمة', 'Our special beef')
  await fillEnglish([typed], {}, offline)
  assert.equal(typed.text.en, 'Our special beef')
  const made = { dish: { ar: 'لحمة', en: 'Meat' } }
  const corrected = dish('لحمة، بصل', 'Beef and onion')
  await fillEnglish([corrected], made, offline)
  assert.equal(corrected.text.en, 'Beef and onion')
})

test('English written here follows its Arabic', async () => {
  const made = { dish: { ar: 'لحمة', en: 'Meat' } }
  const edited = dish('لحمة، بصل', 'Meat')
  await fillEnglish([edited], made, offline)
  assert.equal(edited.text.en, 'Meat, onion')
  assert.deepEqual(made.dish, { ar: 'لحمة، بصل', en: 'Meat, onion' })
})

test('a failed translation leaves the box empty and is tried again', async () => {
  const made = {}
  const entry = dish('ستيك بالكمأة', '', true)
  const { failed } = await fillEnglish([entry], made, offline)
  assert.equal(entry.text.en, '')
  assert.equal(failed.length, 1)
  await fillEnglish([entry], made, async () => 'truffle steak')
  assert.equal(entry.text.en, 'Truffle Steak')
})
