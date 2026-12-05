import { db } from '../config.mjs'

function termsIn(entry) {
  const fields = [entry.furigana ?? entry.title, ...Object.values(entry.annotations ?? {}),
    ...(entry.examples ?? []).map(example => example.furigana),
    ...(entry.data?.studyFocus?.lines ?? []).map(line => line.furigana)]
  const terms = new Set()
  for (const field of fields) {
    for (const term of field?.match(/[\p{Unified_Ideograph}々]+/gu) ?? []) {
      if (!term.startsWith('々')) terms.add(term)
      for (const char of term) if (char !== '々') terms.add(char)
    }
  }
  return terms
}

export async function withGrammarHanViet(entries) {
  const grammar = new Map(entries.filter(entry => entry.kind === 'GRAMMAR').map(entry => [entry, termsIn(entry)]))
  const terms = [...new Set([...grammar.values()].flatMap(terms => [...terms]))]
  if (!terms.length) return entries

  const rows = await db.content.findMany({
    where: { status: 'PUBLISHED', hanViet: { not: '' }, OR: [
      { kind: 'KANJI', title: { in: terms.filter(term => [...term].length === 1) } },
      { kind: 'VOCABULARY', title: { in: terms.filter(term => [...term].length > 1) } }
    ] },
    select: { title: true, hanViet: true },
    orderBy: [{ order: 'asc' }, { id: 'asc' }]
  })
  const readings = new Map()
  for (const { title, hanViet } of rows) if (!readings.has(title)) readings.set(title, hanViet)

  return entries.map(entry => {
    const available = [...(grammar.get(entry) ?? [])].filter(term => readings.has(term))
    return available.length ? { ...entry, hanVietReadings: Object.fromEntries(available.map(term => [term, readings.get(term)])) } : entry
  })
}
