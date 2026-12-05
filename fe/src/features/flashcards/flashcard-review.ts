import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { FlashKind } from '../../shared/study-progress'
import type { Entry } from '../../shared/types'

export type FlashcardEntry = Pick<Entry, 'id' | 'title' | 'level' | 'summary' | 'reading' | 'furigana' | 'annotations'> & { meanings: string[] }
export type RecallRating = 'again' | 'remembered'
type Review = { card: FlashcardEntry; kind: FlashKind; lessons: string[]; step: number; dueDay: number }
interface Reviews {
  cards: Record<string, Review>
  hideReading: boolean
  toggleReading: () => void
  rate: (card: FlashcardEntry, kind: FlashKind, rating: RecallRating, lesson?: string) => number
}

const dayLength = 86_400_000
const intervals = [1, 3, 7]
export function reviewDay(now = new Date()) {
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / dayLength
}
export function reviewDate(day: number) {
  return new Date(day * dayLength).toLocaleDateString('vi-VN', { timeZone: 'UTC' })
}

export const useFlashcardReviews = create<Reviews>()(persist((set, get) => ({
  cards: {}, hideReading: false,
  toggleReading: () => set(state => ({ hideReading: !state.hideReading })),
  rate: (card, kind, rating, lesson) => {
    const day = reviewDay()
    const previous = get().cards[card.id]
    const scheduled = previous && previous.step > 0 && previous.dueDay > day
    const step = rating === 'again' ? 0 : scheduled ? previous.step : Math.min((previous?.step ?? 0) + 1, intervals.length)
    const dueDay = step === 0 ? day : scheduled ? previous.dueDay : day + intervals[step - 1]
    const lessons = previous?.lessons ?? []
    const { id, title, level, summary, reading, furigana } = card
    const meaning = card.meanings[0] || summary
    const annotation = card.annotations?.[meaning]
    const snapshot = { id, title, level, summary, reading, furigana, meanings: [meaning],
      ...(annotation && { annotations: { [meaning]: annotation } }) }
    set(state => ({ cards: { ...state.cards, [card.id]: {
      card: snapshot, kind, step, dueDay, lessons: lesson && !lessons.includes(lesson) ? [...lessons, lesson] : lessons
    } } }))
    return dueDay
  }
}), { name: 'nihongo-flashcard-reviews', partialize: ({ cards, hideReading }) => ({ cards, hideReading }) }))
