import { db } from '../src/config.mjs'
import { searchable } from '../src/services/content-data.mjs'
import { schoolDialogue, schoolKnowledge, schoolListeningId, schoolListeningQuestions, schoolReadingId, schoolReadingQuestions, schoolWords } from '../data/school-n5.mjs'

const studyItems = [...schoolWords, ...schoolKnowledge]
const identity = ({ kind, title, reading = '' }) => ({ kind, title, reading })
const transcript = schoolDialogue.map(({ japanese }, index) => `${index % 2 === 0 ? 'A' : 'B'}：${japanese}`).join('\n')
const translation = schoolDialogue.map(({ vietnamese }, index) => `${index % 2 === 0 ? 'A' : 'B'}: ${vietnamese}`).join('\n')

try {
  await db.$transaction(async tx => {
    const reading = await tx.content.findUnique({ where: { id: schoolReadingId } })
    if (!reading || schoolReadingQuestions.some(item => !reading.data.body?.includes(item.evidence))) {
      throw new Error('Cần có bài đọc gốc “Một ngày ở trường”. Hãy chạy db:seed trước.')
    }
    const entries = await tx.content.findMany({ where: { level: 'N5', status: 'PUBLISHED', OR: studyItems.map(identity) },
      orderBy: [{ order: 'asc' }, { id: 'asc' }] })
    const matches = studyItems.map(item => {
      const entry = entries.find(entry => entry.kind === item.kind && entry.title === item.title && entry.reading === (item.reading ?? ''))
      if (!entry) throw new Error('Thiếu mục N5 ' + item.title + '. Hãy chạy db:seed và db:import trước.')
      return { entry, focus: item.focus }
    })

    for (const { entry, focus } of matches) {
      await tx.content.update({ where: { id: entry.id }, data: { data: { ...entry.data, studyFocus: focus } } })
    }
    await tx.content.update({ where: { id: reading.id }, data: { data: {
      ...reading.data, lessonId: reading.id, comprehension: schoolReadingQuestions
    } } })

    const listening = {
      kind: 'LISTENING', level: 'N5', status: 'PUBLISHED', title: 'Sau buổi học', topic: reading.topic,
      summary: 'Nghe Satō nói về giờ vào học và kế hoạch đến thư viện.', sourceId: reading.sourceId,
      data: { body: transcript, translation, minutes: 2, audioUrl: '/audio/n5-school.wav',
        lessonId: reading.id, comprehension: schoolListeningQuestions }
    }
    const details = { ...listening, searchText: searchable(listening) }
    await tx.content.upsert({ where: { id: schoolListeningId }, create: { id: schoolListeningId, slug: schoolListeningId, ...details }, update: details })

    await tx.contentLink.deleteMany({ where: { fromId: reading.id, label: { in: ['LESSON_FOCUS', 'LESSON_COMPANION'] } } })
    await tx.contentLink.createMany({ data: [
      { fromId: reading.id, toId: schoolListeningId, label: 'LESSON_COMPANION' },
      ...matches.map(({ entry }, order) => ({ fromId: reading.id, toId: entry.id, label: 'LESSON_FOCUS', order }))
    ] })
  }, { timeout: 30_000 })
  console.log('Đã nạp bài N5 “Một ngày ở trường” với 15 từ, 3 mẫu ngữ pháp, 2 chữ Kanji và bài nghe “Sau buổi học”.')
} finally {
  await db.$disconnect()
}
