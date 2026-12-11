import React, { useEffect, useRef, useState } from 'react'
import { createSession, getStudents, sendMessage } from './api.js'
import Visual, { extractCharts, stripCharts } from './components/Visual.jsx'

const welcome = (name, grade) =>
  `નમસ્તે ${name}! હું તમારો ગણિત શિક્ષક છું. હું ફક્ત ધોરણ ${grade} ના ગુજરાતી માધ્યમના ગણિતના પ્રશ્નો જ સમજાવું છું. કોઈ પ્રશ્ન પૂછો.`

function speak(text) {
  if (!('speechSynthesis' in window) || !text.trim()) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text.slice(0, 600))
  utterance.lang = 'gu-IN'
  utterance.rate = 0.9
  window.speechSynthesis.speak(utterance)
}

export default function App() {
  const [students, setStudents] = useState([])
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [messages, setMessages] = useState([])
  const [draft, setDraft] = useState('')
  const [inputType, setInputType] = useState('TEXT')
  const [busy, setBusy] = useState(false)
  const [listening, setListening] = useState(false)
  const [autoSpeak, setAutoSpeak] = useState(false)
  const [error, setError] = useState('')
  const [ocrDraft, setOcrDraft] = useState(null)
  const [ocrStatus, setOcrStatus] = useState('')
  const recognitionRef = useRef(null)
  const fileRef = useRef(null)
  const bottomRef = useRef(null)

  useEffect(() => {
    getStudents().then(setStudents).catch((err) => setError(err.message))
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, busy])

  async function chooseStudent(studentId) {
    setError('')
    try {
      const data = await createSession(studentId)
      setSession(data.sessionId)
      setProfile(data.profile)
      setMessages([{ role: 'teacher', text: welcome(data.profile.name, data.profile.grade) }])
      setOcrDraft(null)
      setDraft('')
    } catch (err) {
      setError(err.message)
    }
  }

  async function ask(text, type = inputType, confidence = null) {
    const question = String(text || '').trim()
    if (!question || !session || busy) return
    setError('')
    setBusy(true)
    setMessages((current) => [...current, { role: 'student', text: question, type }])
    setDraft('')
    setInputType('TEXT')
    try {
      const data = await sendMessage(session, question, type, confidence)
      setMessages((current) => [...current, { role: 'teacher', text: data.reply, mode: data.mode }])
      if (autoSpeak) {
        const lines = stripCharts(data.reply).split('\n').filter(Boolean)
        speak(lines.slice(0, 2).join(' '))
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  function toggleListening() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      setError('આ બ્રાઉઝરમાં અવાજ ઓળખ ઉપલબ્ધ નથી.')
      return
    }
    if (listening) {
      recognitionRef.current?.stop()
      setListening(false)
      return
    }
    const recognition = new SpeechRecognition()
    recognition.lang = 'gu-IN'
    recognition.interimResults = false
    recognition.maxAlternatives = 1
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript
      setDraft(transcript)
      setInputType('STT_TRANSCRIPT')
    }
    recognition.onerror = () => {
      setError('અવાજ મળ્યો નથી. ફરીથી પ્રયાસ કરો.')
      setListening(false)
    }
    recognition.onend = () => setListening(false)
    recognitionRef.current = recognition
    setListening(true)
    recognition.start()
  }

  async function handlePhoto(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setError('')
    setOcrStatus('છબી વાંચી રહ્યો છું...')
    try {
      const { createWorker } = await import('tesseract.js')
      let worker
      try {
        worker = await createWorker('guj+eng')
      } catch {
        worker = await createWorker('eng')
      }
      const { data } = await worker.recognize(file)
      await worker.terminate()
      const text = String(data.text || '').trim()
      if (!text) throw new Error('છબીમાંથી લખાણ મળ્યું નથી.')
      setOcrDraft({ text, confidence: Number(data.confidence || 0) / 100 })
    } catch (err) {
      setError(err.message || 'છબી વાંચી શકાઈ નથી.')
    } finally {
      setOcrStatus('')
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">અ</span>
          <div>
            <h1>AI-શિક્ષક</h1>
            <p>ગુજરાતી માધ્યમ · ગણિત · ધોરણ ૩ થી ૮</p>
          </div>
        </div>
        {profile && (
          <div className="profile-strip">
            <span className="chip">{profile.name}</span>
            <span className="chip">ધોરણ {profile.grade}</span>
            <span className="chip">{profile.subscription === 'pro' ? 'પ્રો યોજના' : 'મફત યોજના'}</span>
            <button className="link-button" onClick={() => { setProfile(null); setSession(null); setMessages([]) }}>બીજો વિદ્યાર્થી</button>
          </div>
        )}
      </header>

      {error && <div className="error-banner" role="alert">{error}</div>}

      {!profile ? (
        <main className="login-card">
          <h2>વિદ્યાર્થી પસંદ કરો</h2>
          <p>ધોરણ અને યોજના સિસ્ટમ નક્કી કરે છે. ચેટમાં ધોરણ બદલી શકાતો નથી.</p>
          <div className="student-list">
            {students.map((student) => (
              <button key={student.id} className="student-button" onClick={() => chooseStudent(student.id)}>
                {student.name}
              </button>
            ))}
          </div>
        </main>
      ) : (
        <>
          <main className="chat-area">
            <div className="chapter-note sidebar-note">
              <strong>માન્ય પાઠ:</strong> {profile.chapters.join(' · ')}
            </div>
            {messages.map((message, index) => {
              const charts = message.role === 'teacher' ? extractCharts(message.text) : []
              const text = message.role === 'teacher' ? stripCharts(message.text) : message.text
              return (
                <div key={index} className={`row ${message.role}`}>
                  <div className="bubble">
                    <p className="message-text">{text}</p>
                    {charts.map((chart, chartIndex) => <Visual key={chartIndex} chart={chart} />)}
                    {message.role === 'teacher' && (
                      <div className="message-meta">
                        {message.mode === 'demo' && <span className="tag">ડેમો મોડ</span>}
                        <button className="speak-button" onClick={() => speak(stripCharts(text))}>સાંભળો</button>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
            {busy && <div className="row teacher"><div className="bubble typing">શિક્ષક વિચારી રહ્યા છે...</div></div>}
            <div ref={bottomRef} />
          </main>

          <footer className="composer-area">
            {ocrDraft && (
              <div className="ocr-card">
                <p><strong>શું પ્રશ્ન આ જ છે?</strong></p>
                <textarea value={ocrDraft.text} onChange={(event) => setOcrDraft({ ...ocrDraft, text: event.target.value })} rows="3" />
                <p className="ocr-confidence">ઓસીઆર વિશ્વાસ: {Math.round(ocrDraft.confidence * 100)}%</p>
                <div className="ocr-actions">
                  <button className="primary" onClick={() => ask(ocrDraft.text, 'OCR_FROM_PHOTO', ocrDraft.confidence)}>હા, જવાબ આપો</button>
                  <button onClick={() => setOcrDraft(null)}>ના, ફરીથી લખું</button>
                </div>
              </div>
            )}
            {ocrStatus && <p className="ocr-status">{ocrStatus}</p>}
            <div className="composer">
              <textarea
                value={draft}
                onChange={(event) => { setDraft(event.target.value); setInputType('TEXT') }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault()
                    ask(draft)
                  }
                }}
                rows="2"
                placeholder="તમારો ગણિતનો પ્રશ્ન લખો..."
                lang="gu"
              />
              <div className="composer-actions">
                <button className="primary" disabled={busy || !draft.trim()} onClick={() => ask(draft)}>મોકલો</button>
                <button className={listening ? 'active' : ''} onClick={toggleListening}>{listening ? 'અવાજ બંધ' : 'અવાજથી પૂછો'}</button>
                <button onClick={() => fileRef.current?.click()}>ફોટો મોકલો</button>
                <button className={autoSpeak ? 'active' : ''} onClick={() => setAutoSpeak(!autoSpeak)}>આપોઆપ વાંચો</button>
                <input ref={fileRef} type="file" accept="image/*" hidden onChange={handlePhoto} />
              </div>
            </div>
          </footer>
        </>
      )}
    </div>
  )
}
