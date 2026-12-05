import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath } from 'node:url'
import { fold, normalize } from '../src/utils.mjs'
import { curriculum } from './curriculum.mjs'

const cache = new URL('../.cache/data/', import.meta.url)
const source = 'https://raw.githubusercontent.com/mifunetoshiro/kanjium/9ebca4589565c696e7c39e089e2e928ad65f678c/data/source_files/raw/accents.txt'
const checksum = '8bd0dd127dab32ceec94cb03ab1ba6b68858ea73421dfa1731af2f373deb4f20'
const digest = bytes => createHash('sha256').update(bytes).digest('hex')
const kana = /^[\p{Script=Hiragana}ー]+$/u

const sqlite = new DatabaseSync(fileURLToPath(new URL('openjlpt.sqlite', cache)), { readOnly: true })
const words = sqlite.prepare('SELECT word, reading, other_forms FROM vocab').all()
sqlite.close()
const wanted = new Set()
for (const { word, reading, other_forms } of words) {
  for (const spelling of [word, ...JSON.parse(other_forms || '[]')]) wanted.add(`${normalize(spelling)}\t${fold(reading)}`)
}
for (const level of curriculum) {
  for (const [word, reading] of level.vocabulary) wanted.add(`${normalize(word)}\t${fold(reading)}`)
}

const target = new URL('kanjium-accents.txt', cache)
let bytes = await readFile(target).catch(error => {
  if (error.code !== 'ENOENT') throw error
})
if (!bytes || digest(bytes) !== checksum) {
  const response = await fetch(source, { signal: AbortSignal.timeout(60_000) })
  if (!response.ok) throw new Error('Kanjium: HTTP ' + response.status)
  bytes = Buffer.from(await response.arrayBuffer())
  if (digest(bytes) !== checksum) throw new Error('Checksum không khớp: Kanjium')
  await mkdir(cache, { recursive: true })
  await writeFile(target, bytes)
}

const readings = new Map()
for (const line of bytes.toString('utf8').split(/\r?\n/u)) {
  const [word, reading, positions] = line.split('\t')
  if (!positions || !/^\d+(,\d+)*$/u.test(positions)) continue
  const spelling = normalize(word)
  const kanaReading = fold(reading || word)
  const key = `${spelling}\t${kanaReading}`
  if (!kana.test(kanaReading) || !wanted.has(key)) continue
  const drops = readings.get(key) ?? new Set()
  for (const position of positions.split(',')) drops.add(Number(position))
  readings.set(key, drops)
}

const rows = [...readings.keys()].sort().map(key => JSON.stringify([...key.split('\t'), ...readings.get(key)]))
await writeFile(new URL('../data/vocabulary-pitch.json', import.meta.url), '[\n' + rows.join(',\n') + '\n]\n')
console.log('Kanjium: ' + rows.length + ' cặp cách viết và cách đọc.')
