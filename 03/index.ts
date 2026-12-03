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

const bottomLeft = (row: number, col: number, deltaRow: number, deltaCol: number): boolean =>
  isTree(row + deltaCol, col - deltaRow)

const bottomRight = (row: number, col: number, deltaRow: number, deltaCol: number): boolean =>
  isTree(row + deltaRow + deltaCol, col + deltaCol - deltaRow)

// Count squares with topmost-leftmost corner `A` at `(row, col)`
// A   B
//:w
// C   D
//    A ----+dr, +dc---- B
//    |                  |
//    +dc, -dr      +dc, -dr
//    |                  |
//    C ----+dr, +dc---- D
const findSquares = (row: number, col: number, allowRotated: boolean): number => {
  let count = 0
  const maxRow = allowRotated ? grid.length : row + 1

  // iterate all rown on the rigth of corner A
  for (let cornerBRow = row; cornerBRow < maxRow; cornerBRow++) {
    const deltaRow = cornerBRow - row
    let fromCol = col + 1

    while (true) {
      const [cornerBCol, found] = nextTreeInRow(cornerBRow, fromCol)
      if (!found) break
      const deltaCol = cornerBCol - col
      if (bottomLeft(row, col, deltaRow, deltaCol) && bottomRight(row, col, deltaRow, deltaCol)) {
        count += 1
      }
      fromCol = cornerBCol + 1
    }
  }

  return count
}

console.log(grid.length, grid[0]?.length)

const solve = (allowRotated: boolean): number => {
  let total = 0

  for (const [row, line] of grid.entries()) {
    for (const [col] of line.entries()) {
      if (!isTree(row, col)) continue
      total += findSquares(row, col, allowRotated)
    }
  }

  return total
}

console.log(`Part 1: ${solve(false)}`)
console.log(`Part 2: ${solve(true)}`)

