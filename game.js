// The rules of the game. Knows nothing about the page, so it can be tested alone.

/** A repeatable random number generator: the same seed always gives the same deck. */
export function seeded(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Two of each pattern number, shuffled fairly (Fisher-Yates). */
export function deal(pairs, random = Math.random) {
  const deck = Array.from({ length: pairs * 2 }, (_, i) => i >> 1)
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]]
  }
  return deck
}

export function newGame(deck) {
  return { deck, open: [], found: new Set(), moves: 0 }
}

/**
 * Turns a card over. Returns what happened: 'ignored', 'first', 'match', 'miss' or 'won'.
 * After a miss both cards stay in game.open until cover() is called.
 */
export function flip(game, i) {
  if (!(i in game.deck) || game.open.length === 2 || game.open.includes(i) || game.found.has(i)) return 'ignored'
  game.open.push(i)
  if (game.open.length === 1) return 'first'
  game.moves++
  const [a, b] = game.open
  if (game.deck[a] !== game.deck[b]) return 'miss'
  game.found.add(a).add(b)
  game.open = []
  return game.found.size === game.deck.length ? 'won' : 'match'
}

export function cover(game) {
  game.open = []
}

/** 3 stars up to 1.5 moves a pair, 2 up to 2.25, otherwise 1. */
export function stars(moves, pairs) {
  return moves <= pairs * 1.5 ? 3 : moves <= pairs * 2.25 ? 2 : 1
}

/** The day's number in the player's own time zone, for example 20260105. */
export function dayNumber(date) {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate()
}
