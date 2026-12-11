const NUMBERS = 'સંખ્યાઓ'

export const CATALOG = {
  3: [NUMBERS, 'સંકલન અને વ્યવકલન', 'ગુણાકાર અને ભાગાકાર', 'ભિન્ન', 'માપ', 'સમય', 'પૈસા', 'આકાર'],
  4: [NUMBERS, 'સંકલન અને વ્યવકલન', 'ગુણાકાર', 'ભાગાકાર', 'ભિન્ન', 'દશાંશ', 'માપ', 'સમય', 'પૈસા', 'આકાર'],
  5: [NUMBERS, 'ગુણાકાર અને ભાગાકાર', 'ભિન્ન', 'દશાંશ', 'ટકા', 'માપ', 'સમય', 'ક્ષેત્રફળ', 'આકાર', 'આલેખ'],
  6: [NUMBERS, 'ગુણક અને અવયવ', 'ભિન્ન', 'દશાંશ', 'ટકા', 'નિષ્પત્તિ', 'વ્યવહારિક ગણિત', 'આલેખ', 'ભૂમિતિ'],
  7: [NUMBERS, 'ગુણિક અને અવયવ', 'ઘાતાંક', 'ભિન્ન', 'દશાંશ', 'ચલન', 'અનુપાત અને પ્રમાણ', 'ટકા', 'વ્યવહારિક ગણિત', 'આલેખ', 'ભૂમિતિ'],
  8: [NUMBERS, 'ઘાતાંક', 'ચલન', 'અનુપાત', 'ટકા', 'લાભ અને નુકસાન', 'વ્યાજ', 'જ્યામિતિ', 'આલેખ', 'સંરચના']
}

export const FREE_CHAPTER_COUNT = 4

export const DEMO_STUDENTS = [
  { id: 'student-a', name: 'આરવ', grade: 3, subscription: 'free' },
  { id: 'student-b', name: 'દિયા', grade: 5, subscription: 'pro' },
  { id: 'student-c', name: 'કૃષ્ણ', grade: 7, subscription: 'free' }
]

export function chaptersFor(student) {
  const chapters = CATALOG[student.grade] || []
  const count = student.subscription === 'pro' ? chapters.length : FREE_CHAPTER_COUNT
  return chapters.slice(0, count)
}
