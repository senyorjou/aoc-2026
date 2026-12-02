import { readText } from '../tools.ts'

const input = readText(new URL('input.txt', import.meta.url)).trim()
// const input = 'vvvvvv'

function* nextOrder(orders: string) {
  yield* orders
}

const routePattern = 'roygbv'
function* nextStep() {
  if (!routePattern) return
  yield* routePattern.slice(1)
  while (true) {
    yield* routePattern
  }
}

const rearrange = (orders: string): string => {
  const counts = new Map<string, number>()
  for (const ch of orders) {
    counts.set(ch, (counts.get(ch) ?? 0) + 1)
  }

  // longest pattern, begins with 'r' and then reverse the original :]
  const longestPattern = 'rvbgyo'
  let result = ''
  for (const color of longestPattern) {
    result += color.repeat(counts.get(color) ?? 0)
  }
  return result
}

const solve = (orders: string): number => {
  let steps = 0
  const orderGen = nextOrder(orders)
  let order = orderGen.next()

  for (const step of nextStep()) {
    if (order.done) break
    steps += 1
    if (order.value === step) {
      order = orderGen.next()
      if (order.done) break
    }
  }

  return steps
}

console.log(`Part 1: ${solve(input)}`)
console.log(`Part 2: ${solve(rearrange(input))}`)

