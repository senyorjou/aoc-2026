import { parseNumbers } from '../tools.ts'

type Entry = [number, number]

// const ids = [57, 57, 55, 57, 76, 78, 57, 45, 43, 78, 43, 76, 43, 78, 57, 45, 57, 76, 43, 43, 76]
const ids = parseNumbers(new URL('./input.txt', import.meta.url))

const counts = new Map<number, number>()
for (const id of ids) {
  counts.set(id, (counts.get(id) ?? 0) + 1)
}

const solve = (sortfn: (a: Entry, b: Entry) => number): void => {
  const result =
    [...counts.entries()]
      .sort(sortfn)
      .slice(0, 3)
      .reduce((acc, [key]) => (acc * key), 1)

  console.log(result)
}

solve((a, b) => b[1] - a[1])
solve((a, b) => a[1] - b[1])

