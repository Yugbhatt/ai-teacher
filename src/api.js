export async function getStudents() {
  const response = await fetch('/api/students')
  if (!response.ok) throw new Error('વિદ્યાર્થીઓની યાદી મળી નથી.')
  return response.json()
}

export async function createSession(studentId) {
  const response = await fetch('/api/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ studentId })
  })
  if (!response.ok) throw new Error('સત્ર શરૂ થઈ શક્યું નથી.')
  return response.json()
}

export async function sendMessage(sessionId, message, inputType, ocrConfidence) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId, message, inputType, ocrConfidence })
  })
  if (!response.ok) {
    const data = await response.json().catch(() => ({}))
    throw new Error(data.error || 'જવાબ મળી શક્યો નથી.')
  }
  return response.json()
}
