const line = (japanese, vietnamese) => ({ japanese, vietnamese })

export const schoolReadingId = 'n5-reading'
export const schoolListeningId = 'n5-school-listening'

export const schoolWords = [
  ['学生', 'がくせい', 'học sinh, sinh viên', '大学の学生', 'sinh viên đại học', '私は学生です。', 'Tôi là học sinh.'],
  ['学校', 'がっこう', 'trường học', '学校へ行く', 'đi đến trường', '八時に学校へ行きます。', 'Tôi đi đến trường lúc tám giờ.'],
  ['先生', 'せんせい', 'thầy, cô giáo', '日本語の先生', 'giáo viên tiếng Nhật', '田中先生は教室にいます。', 'Thầy Tanaka đang ở trong lớp học.'],
  ['授業', 'じゅぎょう', 'tiết học, buổi học', '授業のあと', 'sau buổi học', '授業は九時からです。', 'Buổi học bắt đầu lúc chín giờ.'],
  ['教室', 'きょうしつ', 'phòng học', '教室で勉強する', 'học trong phòng học', '教室で日本語を勉強します。', 'Tôi học tiếng Nhật trong phòng học.'],
  ['毎朝', 'まいあさ', 'mỗi sáng', '毎朝七時に', 'vào lúc bảy giờ mỗi sáng', '毎朝七時に起きます。', 'Mỗi sáng tôi thức dậy lúc bảy giờ.'],
  ['起きる', 'おきる', 'thức dậy', '七時に起きる', 'thức dậy lúc bảy giờ', '明日は七時に起きます。', 'Ngày mai tôi sẽ thức dậy lúc bảy giờ.'],
  ['食べる', 'たべる', 'ăn', '朝ご飯を食べる', 'ăn sáng', '学校へ行く前にパンを食べます。', 'Tôi ăn bánh mì trước khi đi đến trường.'],
  ['行く', 'いく', 'đi đến', '図書館へ行く', 'đi đến thư viện', '授業のあと、図書館へ行きます。', 'Sau buổi học, tôi đi đến thư viện.'],
  ['帰る', 'かえる', 'về, trở về', '家に帰る', 'về nhà', '五時に家に帰ります。', 'Tôi về nhà lúc năm giờ.'],
  ['勉強', 'べんきょう', 'việc học, học tập', '日本語を勉強する', 'học tiếng Nhật', '学校で日本語を勉強します。', 'Tôi học tiếng Nhật ở trường.'],
  ['友達', 'ともだち', 'bạn, bạn bè', '友達と勉強する', 'học với bạn', '放課後、友達と図書館へ行きます。', 'Sau giờ học, tôi đến thư viện với bạn.'],
  ['一緒', 'いっしょ', 'cùng nhau', '友達と一緒に', 'cùng với bạn', '友達と一緒に勉強します。', 'Tôi học cùng bạn.'],
  ['図書館', 'としょかん', 'thư viện', '図書館で本を読む', 'đọc sách ở thư viện', '図書館で勉強しますか。', 'Bạn có học ở thư viện không?'],
  ['本', 'ほん', 'sách', '本を読む', 'đọc sách', '図書館で本を読みます。', 'Tôi đọc sách ở thư viện.']
].map(([title, reading, meaning, phrase, phraseVi, example, exampleVi]) => ({
  kind: 'VOCABULARY', title, reading, focus: { meaning, lines: [line(phrase, phraseVi), line(example, exampleVi)] }
}))

export const schoolKnowledge = [
  { kind: 'KANJI', title: '学', focus: {
    note: 'On ガク gặp trong từ ghép. Kun (まな)ぶ là cách đọc trong động từ 学ぶ.',
    lines: [line('学校', 'trường học · On ガク (がっこう)'), { ...line('学ぶ', 'học · Kun (まな)ぶ'), furigana: '{学|まな}ぶ' }]
  } },
  { kind: 'KANJI', title: '生', focus: {
    note: 'On セイ trong 学生. Kun (い)きる là cách đọc trong động từ 生きる.',
    lines: [line('学生', 'học sinh · On セイ'), { ...line('生きる', 'sống · Kun (い)きる'), furigana: '{生|い}きる' }]
  } },
  { kind: 'GRAMMAR', title: '〜は', focus: {
    note: 'は (đọc わ) nêu chủ đề. Trong câu trả lời cho “Ai là học sinh?”, が có thể đánh dấu người cần xác định.',
    lines: [line('田中さんは学生です。', 'Bạn Tanaka là học sinh.'), line('田中さんが学生です。', 'Bạn Tanaka là người học sinh mà ta đang hỏi đến.')]
  } },
  { kind: 'GRAMMAR', title: '〜です', focus: {
    note: 'Sau danh từ, です tạo câu khẳng định lịch sự. Thêm か để chuyển câu đó thành câu hỏi.',
    lines: [line('学生です。', 'Tôi là học sinh.'), line('学生ですか。', 'Bạn là học sinh à?')]
  } },
  { kind: 'GRAMMAR', title: '〜を', focus: {
    note: 'を đánh dấu đối tượng của hành động. で cho biết nơi hành động diễn ra.',
    lines: [line('本を読みます。', 'Tôi đọc sách.'), line('図書館で本を読みます。', 'Tôi đọc sách ở thư viện.')]
  } }
]

export const schoolReadingQuestions = [
  { prompt: 'Nhân vật học tiếng Nhật ở đâu?', options: ['Ở trường', 'Ở thư viện', 'Ở nhà'], answer: 0,
    evidence: '学校で日本語を勉強します。', explanation: '学校で chỉ nơi diễn ra việc học, tức là ở trường.' },
  { prompt: 'Nhân vật đi đến trường lúc mấy giờ?', options: ['Bảy giờ', 'Tám giờ', 'Chín giờ'], answer: 1,
    evidence: '八時に学校へ行きます。', explanation: '八時に là lúc tám giờ. 七時 trong câu trước là giờ thức dậy.' }
]

export const schoolDialogue = [
  line('佐藤さん、今日の授業は何時からですか。', 'Bạn Satō ơi, buổi học hôm nay bắt đầu lúc mấy giờ?'),
  line('九時からです。授業のあと、図書館へ行きます。', 'Từ chín giờ. Sau buổi học, tôi sẽ đến thư viện.'),
  line('図書館で勉強しますか。', 'Bạn học ở thư viện à?'),
  line('はい。友達と一緒に勉強します。', 'Ừ. Tôi sẽ học cùng bạn.')
]

export const schoolListeningQuestions = [
  { prompt: 'Buổi học bắt đầu lúc mấy giờ?', options: ['Tám giờ', 'Mười giờ', 'Chín giờ'], answer: 2,
    evidence: '九時からです。', explanation: '九時から nghĩa là bắt đầu từ chín giờ.' },
  { prompt: 'Sau buổi học, Satō định làm gì?', options: ['Về nhà', 'Học cùng bạn ở thư viện', 'Đọc sách một mình trong phòng học'], answer: 1,
    evidence: '友達と一緒に勉強します。', explanation: 'Satō nói sẽ đến 図書館 (thư viện) và học 友達と一緒に (cùng bạn).' }
]
