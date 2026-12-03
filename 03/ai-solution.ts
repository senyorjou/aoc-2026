/**
 * Advent of Code 2026 - Day 3 (Functional TypeScript edition)
 *
 * Constraints & Style:
 * - Pure functional design: no `let`, no `for`/`while` loops, and no mutations.
 * - Immutable `readonly` data structures (`Point`, `Vector`, `Forest`) built and traversed
 *   with `map`, `filter`, `reduce`, and small composable higher-order combinators.
 * - Strict type discipline separating `Point` from `Vector` (only `Point + Vector -> Point`,
 *   `Point - Point -> Vector`) using erasable TypeScript syntax runnable directly on Node 24.
 *
 * Reasoning:
 * - Every square (axis-aligned or rotated) has a unique topmost-leftmost corner `A` and an
 *   adjacent corner `B` strictly to its right (`b.col > a.col`, `b.row >= a.row`).
 * - Treating `A -> B` as vector `v = (dr, dc)` and rotating 90 deg clockwise gives `perp = (dc, -dr)`.
 *   The remaining two corners must then lie at `C = A + perp` and `D = B + perp` (`hasTree` in O(1)).
 * - Counting `(A, B)` pairs satisfying this invariant finds every square once with zero deduplication.
 * - Part 1 restricts `B` to `A`'s row (`dr = 0`); Part 2 scans rows `[a.row .. a.row + a.col]` since
 *   `C.col = a.col - dr >= 0` makes any lower row impossible.
 */

import { readText } from '../tools.ts'

type Point = { readonly row: number; readonly col: number }
type Vector = { readonly dr: number; readonly dc: number }
type Predicate<A> = (value: A) => boolean

type Forest = {
  readonly rows: number
  readonly cols: number
  readonly treesByRow: readonly (readonly Point[])[]
  readonly hasTree: Predicate<Point>
}

// --- Pure functional combinators ---

const sumBy = <A>(xs: readonly A[], project: (item: A) => number): number =>
  xs.reduce((acc, item) => acc + project(item), 0)

const countWhere = <A>(xs: readonly A[], pred: Predicate<A>): number =>
  xs.reduce((acc, item) => (pred(item) ? acc + 1 : acc), 0)

// --- 2D Point / Vector algebra ---

const delta = (from: Point, to: Point): Vector => ({
  dr: to.row - from.row,
  dc: to.col - from.col,
})

const rotate90CW = ({ dr, dc }: Vector): Vector => ({
  dr: dc,
  dc: -dr,
})

const translate = (origin: Point, v: Vector): Point => ({
  row: origin.row + v.dr,
  col: origin.col + v.dc,
})

// --- Forest model & parsing ---

/** Parse an ASCII tree grid into an immutable `Forest` indexed by row. */
export const parseForest = (raw: string): Forest => {
  const lines = raw.split(/\r?\n/).filter((line) => line !== '')
  const rows = lines.length
  const cols = lines[0]?.length ?? 0

  const treesByRow = lines.map((line, row) =>
    [...line]
      .map((cell, col): Point | null => (cell === '#' ? { row, col } : null))
      .filter((point): point is Point => point !== null),
  )

  return {
    rows,
    cols,
    treesByRow,
    hasTree: ({ row, col }) =>
      row >= 0 && row < rows && col >= 0 && col < cols && lines[row]?.[col] === '#',
  }
}

// --- Square detection ---

/**
 * Given topmost-leftmost corner `a`, return true when candidate corner `b` (`b.col > a.col`,
 * `b.row >= a.row`) forms a valid square with corners `c = a + rot90(b - a)` and `d = b + rot90(b - a)`.
 */
const completesSquare =
  (forest: Forest, a: Point): Predicate<Point> =>
  (b) => {
    if (b.col <= a.col) return false
    const perp = rotate90CW(delta(a, b))
    return forest.hasTree(translate(a, perp)) && forest.hasTree(translate(b, perp))
  }

// `c.col = a.col - (b.row - a.row) >= 0` implies `b.row <= a.row + a.col`.
const candidateRows = (
  forest: Forest,
  a: Point,
  allowRotated: boolean,
): readonly (readonly Point[])[] =>
  allowRotated
    ? forest.treesByRow.slice(a.row, Math.min(forest.rows, a.row + a.col + 1))
    : [forest.treesByRow[a.row] ?? []]

const countSquaresFrom =
  (forest: Forest, allowRotated: boolean) =>
  (a: Point): number => {
    const isSquareEdge = completesSquare(forest, a)
    return sumBy(candidateRows(forest, a, allowRotated), (rowTrees) =>
      countWhere(rowTrees, isSquareEdge),
    )
  }

/** Count all axis-aligned (or optionally rotated) 4-tree squares in `forest`. */
export const countSquares = (forest: Forest, allowRotated: boolean): number =>
  sumBy(forest.treesByRow, (rowTrees) =>
    sumBy(rowTrees, countSquaresFrom(forest, allowRotated)),
  )

if (import.meta.main) {
  const forest = parseForest(readText(new URL('./input.txt', import.meta.url)))
  console.log(`Part 1: ${countSquares(forest, false)}`)
  console.log(`Part 2: ${countSquares(forest, true)}`)
}
