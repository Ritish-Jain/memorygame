// Phulkari-style tiles drawn from a pattern number. In "twins" mode tiles come in look-alike
// pairs that share colours and differ only in the stitch, so colour alone won't find the match.
const COLOURS = [
  ['#ffab12', '#d4145a', '#fff3dc'], ['#1f8a5b', '#ffab12', '#fff3dc'], ['#3340a8', '#ff7a1a', '#fff3dc'],
  ['#d4145a', '#7fd1c7', '#fff3dc'], ['#ff7a1a', '#5b1a4a', '#ffd76a'], ['#5b1a4a', '#ff8fb8', '#ffd76a'],
  ['#0f6b78', '#ffd76a', '#ff5a3c'], ['#c22f1e', '#fff3dc', '#1f8a5b'], ['#ffd76a', '#3340a8', '#c22f1e'],
  ['#2b2b2b', '#ff8fb8', '#ffab12'], ['#7fd1c7', '#c22f1e', '#3340a8'], ['#ff8fb8', '#0f6b78', '#fff3dc'],
]
export const NAMES = ['diamond', 'star', 'steps', 'cross', 'petals', 'arrows', 'squares', 'ladder', 'hourglass', 'wheat', 'checks', 'eye']

const SIZE = 12
/** Which of three colours a stitch gets. x and y are the distance from the middle, 0 to 5. */
const RULES = [
  (x, y) => Math.floor((x + y) / 2) % 3,
  (x, y) => (x * y < 3 ? 1 : x + y < 6 ? 2 : 0),
  (x, y) => (Math.floor(x / 2) + Math.floor(y / 2)) % 3,
  (x, y) => (x < 2 || y < 2 ? 1 : x + y > 8 ? 2 : 0),
  (x, y) => ((x - 3) ** 2 + (y - 3) ** 2 < 5 ? 1 : x + y < 2 ? 2 : 0),
  (x, y) => (Math.abs(x - y) < 1 ? 1 : x > y ? 0 : 2),
  (x, y) => Math.floor(Math.max(x, y) / 2) % 3,
  (x, y) => (y % 2 ? 0 : x < 4 ? 1 : 2),
  (x, y) => (x > y + 1 ? 1 : x + y < 4 ? 2 : 0),
  (x, y) => ((x + y) % 3 === 0 ? 1 : x < 1 ? 2 : 0),
  (x, y) => (Math.floor(x / 3) === Math.floor(y / 3) ? 1 : x + y < 3 ? 2 : 0),
  (x, y) => (x + 2 * y < 4 ? 2 : x + 2 * y < 9 ? 1 : 0),
]

export function look(n, twins) {
  return twins ? { rule: n, colours: COLOURS[n >> 1] } : { rule: n, colours: COLOURS[n] }
}

export function tile(n, twins = false) {
  const { rule, colours } = look(n, twins)
  let stitches = ''
  for (let row = 0; row < SIZE; row++) for (let col = 0; col < SIZE; col++) {
    const x = col < 6 ? 5 - col : col - 6, y = row < 6 ? 5 - row : row - 6
    // Quarters are stitched in opposite directions, as in real phulkari
    const across = (col < 6) === (row < 6)
    const [w, h] = across ? [8.6, 5.6] : [5.6, 8.6]
    stitches += `<rect x="${col * 8 + 4 - w / 2 + 2}" y="${row * 8 + 4 - h / 2 + 2}" width="${w}" height="${h}" rx="2.6" fill="${colours[RULES[rule](x, y)]}"/>`
  }
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${stitches}</svg>`
}
