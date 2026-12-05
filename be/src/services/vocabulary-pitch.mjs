import rows from '../../data/vocabulary-pitch.json' with { type: 'json' }
import { fold, normalize } from '../utils.mjs'

const readings = new Map(rows.map(([spelling, reading, ...drops]) => [`${spelling}\t${reading}`, drops]))
const hasKanji = /\p{Script=Han}/u

export function vocabularyPitch({ title, reading, data }) {
  const kana = fold(reading)
  const lookup = spelling => readings.get(`${normalize(spelling)}\t${kana}`)
  const spellings = [title, ...(data.otherForms ?? [])]
  // A kana headword may represent a specific homophone, identified by its kanji spelling.
  const written = spellings.filter(spelling => hasKanji.test(spelling))
  for (const spelling of written.length ? written : spellings) {
    const drops = lookup(spelling)
    if (drops) return drops
  }
}
