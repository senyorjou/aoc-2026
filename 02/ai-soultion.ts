import { readText } from '../tools.ts'

const ROUTE = 'roygbv'
const RING_SIZE = ROUTE.length
const INVALID_INDEX = 255
const REVERSE_INDICES = Array.from({ length: RING_SIZE }, (_, k) => (RING_SIZE - k) % RING_SIZE)

// ASCII charCode -> ring index lookup table so instruction parsing avoids hashing and allocations.
const CHAR_TO_INDEX = (() => {
  const table = new Uint8Array(128).fill(INVALID_INDEX)
  for (let i = 0; i < RING_SIZE; i++) {
    table[ROUTE.charCodeAt(i)] = i
  }
  return table
})()

/** Forward ring distance from `from` to `to` (1..RING_SIZE; same color loops the full ring). */
const ringDistance = (from: number, to: number): number =>
  ((to - from + RING_SIZE - 1) % RING_SIZE) + 1

/**
 * Solve both parts in a single O(n) pass with O(1) auxiliary space:
 * - Part 1 sums `ringDistance` sequentially without simulating intermediate route steps.
 * - Part 2 counts color frequencies, then folds in reverse-ring order (0, 5, 4, 3, 2, 1),
 *   paying `ringDistance(pos, idx)` on the first visit and `RING_SIZE` per remaining copy.
 */
export const solve = (orders: string): { part1: number; part2: number } => {
  const counts = Array<number>(RING_SIZE).fill(0)
  let part1 = 0
  let pos1 = 0

  for (let i = 0; i < orders.length; i++) {
    const code = orders.charCodeAt(i)
    const target = code < 128 ? (CHAR_TO_INDEX[code] ?? INVALID_INDEX) : INVALID_INDEX
    if (target === INVALID_INDEX) {
      throw new Error(`Invalid instruction '${orders[i]}' at index ${i}`)
    }
    part1 += ringDistance(pos1, target)
    pos1 = target
    counts[target] = (counts[target] ?? 0) + 1
  }

  const [part2] = REVERSE_INDICES.reduce<[number, number]>(
    ([total, pos], idx) => {
      const count = counts[idx] ?? 0
      if (count === 0) return [total, pos]
      return [total + ringDistance(pos, idx) + (count - 1) * RING_SIZE, idx]
    },
    [0, 0],
  )

  return { part1, part2 }
}

if (import.meta.main) {
  const input = readText(new URL('input.txt', import.meta.url)).trim()
  const { part1, part2 } = solve(input)

  console.log(`Part 1: ${part1}`)
  console.log(`Part 2: ${part2}`)
}
