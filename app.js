import { cover, dayNumber, deal, flip, newGame, seeded, stars } from './game.js'
import { NAMES, tile } from './patterns.js'

const $ = (id) => document.getElementById(id)
const MODES = {
  daily: { pairs: 10, cols: 4, hint: 'Everyone gets this same deck today. A new one comes at midnight.' },
  easy: { pairs: 6, cols: 3, hint: 'Find the two tiles with the same stitching.' },
  normal: { pairs: 8, cols: 4, hint: 'Find the two tiles with the same stitching.' },
  twins: { pairs: 12, cols: 4, twins: true, hint: 'Careful: every tile has a twin in the same colours. Look at the stitches.' },
}
let game, mode, day, started, ticking, covering, seconds

// Storage can be switched off in a browser. The game should still work.
const saved = { get(k) { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* not kept */ } } }
const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const label = (i, face) => `Card ${i + 1}, ${face}`

function start() {
  clearInterval(ticking); clearTimeout(covering)
  mode = $('mode').value
  day = dayNumber(new Date())
  const { pairs, cols, hint, twins } = MODES[mode]
  game = newGame(deal(pairs, mode === 'daily' ? seeded(day) : Math.random))
  started = null; seconds = 0
  $('moves').textContent = 0; $('time').textContent = '0:00'; $('hint').textContent = hint; $('said').textContent = ''
  const board = $('board')
  board.style.setProperty('--cols', cols); board.style.setProperty('--rows', (pairs * 2) / cols)
  board.classList.toggle('wide', pairs === 12)
  // The pattern is only added when a card is turned, so the page's code doesn't give answers away
  board.replaceChildren(...game.deck.map((_, i) => {
    const card = document.createElement('button')
    card.className = 'card'
    card.innerHTML = '<span><i></i></span>'
    card.setAttribute('aria-label', label(i, 'face down'))
    card.addEventListener('click', () => turn(i, twins))
    return card
  }))
}

function turn(i, twins) {
  if (game.open.length === 2) hide()  // don't make quick players wait
  const result = flip(game, i)
  if (result === 'ignored') return
  if (!started) {
    started = Date.now()
    ticking = setInterval(() => { $('time').textContent = clock(seconds = Math.floor((Date.now() - started) / 1000)) }, 250)
  }
  const cards = $('board').children, name = NAMES[game.deck[i]]
  cards[i].firstChild.querySelector('svg')?.remove()
  cards[i].firstChild.insertAdjacentHTML('beforeend', tile(game.deck[i], twins))
  cards[i].classList.add('up')
  cards[i].setAttribute('aria-label', label(i, name))
  $('moves').textContent = game.moves
  $('said').textContent = { first: name, miss: `${name}. No match.`, match: `${name}. Match!`, won: `${name}. All found!` }[result]
  if (result === 'miss') {
    game.open.forEach((n) => cards[n].classList.add('miss'))
    covering = setTimeout(hide, 1100)
  }
  if (result === 'match' || result === 'won') {
    game.found.forEach((n) => { cards[n].classList.add('found'); cards[n].setAttribute('aria-label', label(n, `${NAMES[game.deck[n]]}, found`)) })
  }
  if (result === 'won') finish()
}

function hide() {
  clearTimeout(covering)
  for (const n of game.open) {
    const card = $('board').children[n]
    card.classList.remove('up', 'miss')
    card.setAttribute('aria-label', label(n, 'face down'))
  }
  cover(game)
}

function finish() {
  clearInterval(ticking)
  seconds = Math.floor((Date.now() - started) / 1000)
  $('time').textContent = clock(seconds)
  const n = stars(game.moves, MODES[mode].pairs), key = mode === 'daily' ? `daily-${day}` : mode
  const old = saved.get(key), better = !old || game.moves < old.moves || (game.moves === old.moves && seconds < old.seconds)
  if (better) saved.set(key, { moves: game.moves, seconds })
  $('won').textContent = ['Got there', 'Nicely done', 'Sharp eyes'][n - 1]
  $('score').textContent = `${'★'.repeat(n)}${'☆'.repeat(3 - n)}  ${game.moves} moves in ${clock(seconds)}`
  $('best').textContent = !old ? 'Your first finish in this game.' : better ? 'Your best yet.' : `Your best is ${old.moves} moves in ${clock(old.seconds)}.`
  $('share').textContent = 'Copy result'
  setTimeout(() => $('end').showModal(), 700)
}

$('mode').addEventListener('change', start)
$('again').addEventListener('click', start)
$('next').addEventListener('click', () => { $('end').close(); start() })
$('share').addEventListener('click', async () => {
  const what = mode === 'daily' ? `today’s deck (${day})` : `the ${mode} game`
  try {
    await navigator.clipboard.writeText(`Phulkari memory, ${what}: ${game.moves} moves in ${clock(seconds)}. ${location.href}`)
    $('share').textContent = 'Copied'
  } catch { $('share').textContent = 'Could not copy' }
})
// Arrow keys move between cards; Tab and Enter work as usual
$('board').addEventListener('keydown', (e) => {
  const cards = [...e.currentTarget.children], at = cards.indexOf(document.activeElement)
  const cols = getComputedStyle(e.currentTarget).gridTemplateColumns.split(' ').length
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[e.key]
  if (step && cards[at + step]) { e.preventDefault(); cards[at + step].focus() }
})
start()
