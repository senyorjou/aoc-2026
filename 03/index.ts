import { parseGrid } from '../tools.ts'

type Cell = '.' | '#'
type TreeMatch = [number, true] | [undefined, false]

// const grid = parseGrid<Cell>(new URL('./input-test.txt', import.meta.url))
const grid = parseGrid<Cell>(new URL('./input.txt', import.meta.url))

const isTree = (row: number, col: number): boolean =>
  grid[row]?.[col] === '#'

const nextTreeInRow = (row: number, fromCol: number): TreeMatch => {
  const line = grid[row]
  if (!line) return [undefined, false]
  for (let col = fromCol; col < line.length; col++) {
    if (isTree(row, col)) return [col, true]
  }
  return [undefined, false]
}

const bottomLeft = (row: number, col: number, side: number): boolean =>
  isTree(row + side, col)

const bottomRight = (row: number, col: number, side: number): boolean =>
  isTree(row + side, col + side)

/** Count all squares having `(row, col)` as their top-left `#` corner. */
const findSquares = (row: number, col: number): number => {
  let count = 0
  let fromCol = col + 1

  while (true) {
    const [nextCol, found] = nextTreeInRow(row, fromCol)

    if (!found) return count

    const side = nextCol - col
    if (bottomLeft(row, col, side) && bottomRight(row, col, side)) {
      count += 1
    }
    fromCol = nextCol + 1
  }
}

console.log(grid.length, grid[0]?.length)

const solve = () => {
  let total = 0

  for (const [row, line] of grid.entries()) {
    for (const [col] of line.entries()) {
      if (!isTree(row, col)) continue
      total += findSquares(row, col)
    }
  }

  console.log(`Total squares: ${total}`)
}

solve()

