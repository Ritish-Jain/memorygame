import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cover, dayNumber, deal, flip, newGame, seeded, stars } from '../game.js'
import { look, NAMES, tile } from '../patterns.js'

test('a deck has exactly two of each pattern', () => {
  const deck = deal(8)
  assert.equal(deck.length, 16)
  for (let n = 0; n < 8; n++) assert.equal(deck.filter((c) => c === n).length, 2)
})

test('the same day deals the same deck, the next day another', () => {
  assert.deepEqual(deal(10, seeded(20260105)), deal(10, seeded(20260105)))
  assert.notDeepEqual(deal(10, seeded(20260105)), deal(10, seeded(20260106)))
})

test('the shuffle is fair', () => {
  const random = seeded(1), first = Array(4).fill(0), rounds = 20000
  for (let i = 0; i < rounds; i++) first[deal(4, random)[0]]++
  for (const n of first) assert.ok(Math.abs(n / rounds - 0.25) < 0.02, `${first}`)
})

test('match, miss and win', () => {
  const game = newGame([0, 0, 1, 1])
  assert.equal(flip(game, 0), 'first')
  assert.equal(flip(game, 2), 'miss')
  assert.equal(flip(game, 3), 'ignored', 'no third card while two are open')
  cover(game)
  assert.equal(flip(game, 0), 'first')
  assert.equal(flip(game, 0), 'ignored', 'the same card twice is not a pair')
  assert.equal(flip(game, 1), 'match')
  assert.equal(flip(game, 1), 'ignored', 'found cards stay')
  assert.equal(flip(game, 9), 'ignored')
  flip(game, 2)
  assert.equal(flip(game, 3), 'won')
  assert.equal(game.moves, 3)
})

test('stars', () => assert.deepEqual([12, 13, 18, 19].map((m) => stars(m, 8)), [3, 2, 2, 1]))

test('the day number uses the local date', () => assert.equal(dayNumber(new Date(2026, 0, 5, 23, 59)), 20260105))

test('every tile is different, and twins share colours but not stitches', () => {
  assert.equal(new Set(NAMES.map((_, n) => tile(n))).size, 12)
  assert.equal(new Set(NAMES.map((_, n) => tile(n, true))).size, 12)
  for (let n = 0; n < 12; n += 2) {
    assert.deepEqual(look(n, true).colours, look(n + 1, true).colours)
    assert.notEqual(look(n, true).rule, look(n + 1, true).rule)
  }
})
