import type { StudyEntry } from '../../shared/types'

function splitMora(reading: string) {
  return reading.normalize('NFKC').match(/.[ぁぃぅぇぉゃゅょゎァィゥェォャュョヮ]?/gu) ?? []
}

export function VocabularyPronunciation({ entry }: { entry: StudyEntry }) {
  const { reading, data: { romaji, pitchAccents } } = entry
  const morae = splitMora(reading)
  const drops = pitchAccents?.filter(drop => Number.isInteger(drop) && drop >= 0 && drop <= morae.length) ?? []
  if (!morae.length || !drops.length) return <>
    {reading && <div><dt>Hiragana / Katakana</dt><dd lang="ja">{reading}</dd></div>}
    {romaji && <div><dt>Romaji</dt><dd>{romaji}</dd></div>}
  </>

  return <div className="pronunciation-row">
    <dt>Cao độ (Tokyo)</dt>
    <dd className="pitch-readings">{drops.map(drop => <div className="pitch-reading" key={drop}>
      <PitchPattern morae={morae} drop={drop} />
      {romaji && <span className="pitch-romaji">{romaji}</span>}
    </div>)}</dd>
  </div>
}

function PitchPattern({ morae, drop }: { morae: string[]; drop: number }) {
  const levels = morae.map((_, index) => drop === 1 ? index === 0 : index > 0 && (drop === 0 || index < drop))
  const contour = levels.map(high => high ? 'cao' : 'thấp').join(' → ')
  const label = `${contour}, ${drop ? `hạ giọng sau nhịp ${drop}` : 'không có điểm hạ giọng'}`

  return <span className="pitch-pattern" role="img" aria-label={`${morae.join('')}, ${label}`} title={label}>
    {morae.map((mora, index) => {
      const high = levels[index]
      const transition = index + 1 === drop || (index === 0 && drop !== 1)
      return <span key={index} className="pitch-mora" data-level={high ? 'high' : 'low'} data-transition={transition || undefined} lang="ja">{mora}</span>
    })}
  </span>
}
