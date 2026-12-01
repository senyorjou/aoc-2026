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

export const parseNumbers = (fileUrl: URL | string): number[] =>
  readText(fileUrl)
    .split(/\r?\n/)
    .filter((line) => line.trim() !== '')
    .map(Number)
    .filter(Number.isFinite)
