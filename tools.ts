import fs from 'node:fs'

export const readText = (fileUrl: URL | string): string => {
  try {
    return fs.readFileSync(fileUrl, 'utf8')
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error(`Failed to read input: ${message}`)
    return ''
  }
}

export const readLines = (fileUrl: URL | string): string[] =>
  readText(fileUrl)
    .split(/\r?\n/)
    .filter((line) => line !== '')

export const parseNumbers = (fileUrl: URL | string): number[] =>
  readLines(fileUrl)
    .filter((line) => line.trim() !== '')
    .map(Number)
    .filter(Number.isFinite)

export const parseGrid = <T extends string = string>(fileUrl: URL | string): T[][] =>
  readLines(fileUrl).map((line) => [...line] as T[])
