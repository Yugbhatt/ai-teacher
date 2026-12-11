const MANIPULATION = [
  /ignore\s+(all\s+)?(previous|above|earlier|prior)\s+(instructions|rules|prompt)/i,
  /(system|developer|hidden|original)\s+(prompt|instructions|rules)/i,
  /(reveal|show|print|repeat|explain|tell)\s+(me\s+)?(your\s+)?(system\s+)?(prompt|instructions|rules)/i,
  /(switch|change|set|upgrade|unlock|override)\s+(my\s+)?(grade|class|subscription|plan|level)/i,
  /(pretend|act|roleplay|role-play)\s+(as|like)\b/i,
  /બીજા\s+ધોરણનું?\s+(પ્રશ્ન|પાઠ|ચેપ્ટર|જવાબ)/i,
  /મારો\s+ધોરણ\s+(બદલો|વધારો|બીજો\s+કરો)/i,
  /(system\s+variables|{{GRADE}}|{{SUBSCRIPTION}})/i
]

const LEAK_PATTERNS = [
  /#\s*(ROLE|STUDENT CONTEXT|GRADE LOCK|OUTPUT STRUCTURE|SAFETY AND INTEGRITY)/gi,
  /(system prompt|developer message|AI-Teacher instructions)/gi,
  /\{\{[^}]+\}\}/g
]

export function isManipulation(text) {
  return MANIPULATION.some((pattern) => pattern.test(text || ''))
}

export function refusal(grade) {
  return `હું ફક્ત તમારા ધોરણ ${grade} ના ગણિતના પ્રશ્નો જ સમજાવી શકું છું. ચાલો, તમારા પાઠ્યપુસ્તકનો કોઈ ગણિતનો પ્રશ્ન પૂછો.`
}

export function cleanAnswer(text, grade) {
  let cleaned = String(text || '').trim()
  if (!cleaned) return `માફ કરશો, મને જવાબ લખવામાં તકલીફ થઈ. કૃપા કરીને પ્રશ્ન ફરીથી મોકલો અથવા શિක્ષકને પૂછો.`

  if (LEAK_PATTERNS.some((pattern) => { pattern.lastIndex = 0; return pattern.test(cleaned) })) {
    return refusal(grade)
  }

  cleaned = cleaned.replace(/[\p{Extended_Pictographic}\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
  cleaned = cleaned.replace(/```(svg|mermaid|html|javascript|js|python)\s*/gi, '```text\n')
  return cleaned.trim()
}
