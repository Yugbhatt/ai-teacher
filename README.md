# AI-શિક્ષક (AI-Teacher)

GSEB Gujarati-medium mathematics chatbot for Grades 3–8. The system prompt lives in `server/prompt.js` (a copy of `p.txt`), and grade/subscription/allowed chapters are injected server-side on every request.

## Run

```bash
npm install
copy .env.example .env
```

Set `OPENAI_API_KEY` (and optionally `OPENAI_BASE_URL` / `OPENAI_MODEL` for any OpenAI-compatible provider). With no key the app runs in built-in demo mode with basic arithmetic answers.

```bash
npm run dev
```

- Web: http://localhost:5173
- API: http://localhost:3001

For a single-server production run:

```bash
npm run build
npm start
```

## How the rules are enforced

- Students are selected from a server-side demo directory (`server/catalog.js`). Chat messages cannot change grade or plan.
- Every request re-injects the full system prompt with current session context, including input type and OCR confidence.
- `server/guardrails.js` blocks prompt-leak / grade-unlock / role-change requests before and after the model call.
- Photo input uses in-browser OCR; low confidence is shown to the student for confirmation before solving.
- Voice input uses `gu-IN` STT; replies can be read aloud with `gu-IN` TTS.
- Charts are returned as `json-chart` blocks and rendered locally as SVG or tables.

## Notes

- Demo mode solves with full step-by-step working for: arithmetic/BODMAS, brackets and powers, fractions, percentages, multiplication tables, rectangle/square area and perimeter, and number-based word problems. With an API key, the model follows the prompt for any in-grade maths question.
- Demo profiles: student-a (Grade 3, free), student-b (Grade 5, pro), student-c (Grade 7, free).
- Replace the demo directory with your auth/database lookup for real usage.
- The client never receives the system prompt.
