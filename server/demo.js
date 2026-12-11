const GU_DIGITS = ['૦', '૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯']
const ARABIC_TO_ASCII = { '૦': '0', '૧': '1', '૨': '2', '૩': '3', '૪': '4', '૫': '5', '૬': '6', '૭': '7', '૮': '8', '૯': '9' }
const WORDS = {
  શૂન્ય: 0, એક: 1, બે: 2, ત્રણ: 3, ચાર: 4, પાંચ: 5, છ: 6, સાત: 7, આઠ: 8, નવ: 9, દસ: 10,
  અગિયાર: 11, બાર: 12, તેર: 13, ચૌદ: 14, પંદર: 15, સોળ: 16, સત્તર: 17, અઢાર: 18, ઓગણીસ: 19, વીસ: 20
}

function toGu(value) {
  return String(round(value)).replace(/\d/g, (digit) => GU_DIGITS[Number(digit)])
}

function round(value) {
  return Math.round(Number(value) * 1e6) / 1e6
}

function gcd(a, b) {
  let x = Math.abs(Math.round(a))
  let y = Math.abs(Math.round(b))
  while (y) [x, y] = [y, x % y]
  return x || 1
}

function normalize(input) {
  let text = String(input || '').toLowerCase()
  text = text.replace(/[૦-૯]/g, (digit) => ARABIC_TO_ASCII[digit])
  for (const [word, value] of Object.entries(WORDS)) {
    text = text.replace(new RegExp(word, 'g'), String(value))
  }
  return text
    .replace(/[×x]/g, '*')
    .replace(/÷/g, '/')
    .replace(/\bplus\b|\bઉમેરો\b|\bવધારે\b/g, '+')
    .replace(/\bminus\b|\bબાદ\b|\bઓછું\b/g, '-')
    .replace(/\btimes\b|\bગુણો\b/g, '*')
}

function numbers(text) {
  return [...text.matchAll(/\d+(?:\.\d+)?/g)].map((match) => Number(match[0]))
}

function build({ check, answer, methods, visual, verify, practice }) {
  const lines = [`પ્રશ્ન ચકાસણી: ${check}`, `જવાબ: ${answer}`]
  methods.forEach((method, index) => {
    lines.push(`રીત ${index + 1} (${method.label}):`)
    method.steps.forEach((step, stepIndex) => lines.push(`  ${stepIndex + 1}. ${step}`))
  })
  if (visual) lines.push(`આકૃતિ / આલેખ: ${visual}`)
  lines.push(`ચકાસણી: ${verify}`)
  lines.push(`પ્રેક્ટિસ પ્રશ્ન: ${practice}`)
  return lines.join('\n')
}

function expressionSolver(source) {
  const tokens = source.match(/\d+(?:\.\d+)?|[()+\-*/^]/g)
  if (!tokens || !tokens.some((token) => /[+\-*/^]/.test(token))) return null
  let position = 0
  const steps = []

  const peek = () => tokens[position]
  const take = () => tokens[position++]

  function primary() {
    if (peek() === '(') {
      take()
      const value = sum()
      if (peek() === ')') take()
      return value
    }
    return Number(take())
  }

  function power() {
    let value = primary()
    while (peek() === '^') {
      take()
      const exponent = primary()
      const result = Math.pow(value, exponent)
      steps.push(`${toGu(value)} ની ઘાત ${toGu(exponent)} = ${toGu(result)}`)
      value = result
    }
    return value
  }

  function product() {
    let value = power()
    while (peek() === '*' || peek() === '/') {
      const op = take()
      const next = power()
      if (op === '/' && next === 0) return NaN
      const result = op === '*' ? value * next : value / next
      steps.push(`${toGu(value)} ${op === '*' ? 'વખત' : 'વડે ભાગ'} ${toGu(next)} = ${toGu(result)}`)
      value = result
    }
    return value
  }

  function sum() {
    let value = product()
    while (peek() === '+' || peek() === '-') {
      const op = take()
      const next = product()
      const result = op === '+' ? value + next : value - next
      steps.push(`${toGu(value)} ${op === '+' ? 'ઉમેરો' : 'બાદ'} ${toGu(next)} = ${toGu(result)}`)
      value = result
    }
    return value
  }

  const value = sum()
  if (position !== tokens.length || !Number.isFinite(value)) return null
  return { value: round(value), steps }
}

function fractionSolver(source) {
  const match = source.match(/(\d+)\s*\/\s*(\d+)\s*([+\-*/])\s*(\d+)\s*\/\s*(\d+)/)
  if (!match) return null
  const [, aText, bText, op, cText, dText] = match
  const a = Number(aText)
  const b = Number(bText)
  const c = Number(cText)
  const d = Number(dText)
  if (b === 0 || d === 0) return { invalid: true }

  const steps = []
  let numerator
  let denominator

  if (op === '+' || op === '-') {
    const common = b * d / gcd(b, d)
    const first = common / b
    const second = common / d
    steps.push(`છેદ ${toGu(b)} અને ${toGu(d)} નો લઘુત્તમ સમાપવર્તક ${toGu(common)} છે.`)
    steps.push(`પહેલો ભિન્ન: ${toGu(a)} × ${toGu(first)} = ${toGu(a * first)}; છેદ ${toGu(common)}.`)
    steps.push(`બીજો ભિન્ન: ${toGu(c)} × ${toGu(second)} = ${toGu(c * second)}; છેદ ${toGu(common)}.`)
    numerator = op === '+' ? a * first + c * second : a * first - c * second
    denominator = common
    steps.push(`અંશ ${op === '+' ? 'ઉમેરો' : 'બાદ'}: ${toGu(numerator)} / ${toGu(denominator)}.`)
  } else if (op === '*') {
    numerator = a * c
    denominator = b * d
    steps.push(`અંશનો ગુણાકાર: ${toGu(a)} × ${toGu(c)} = ${toGu(numerator)}.`)
    steps.push(`છેદનો ગુણાકાર: ${toGu(b)} × ${toGu(d)} = ${toGu(denominator)}.`)
  } else {
    if (c === 0) return { invalid: true }
    numerator = a * d
    denominator = b * c
    steps.push(`ભાગાકાર માટે બીજો ભિન્ન ઉલટાવો: ${toGu(d)} / ${toGu(c)}.`)
    steps.push(`અંશ: ${toGu(a)} × ${toGu(d)} = ${toGu(numerator)}; છેદ: ${toGu(b)} × ${toGu(c)} = ${toGu(denominator)}.`)
  }

  const divisor = gcd(numerator, denominator)
  numerator /= divisor
  denominator /= divisor
  steps.push(`સરળ સ્વરૂપ: ${toGu(numerator)} ભાગ ${toGu(denominator)}.`)

  const symbol = { '+': '+', '-': '-', '*': '×', '/': '÷' }[op]
  const equation = `${toGu(a)} ભાગ ${toGu(b)} ${symbol} ${toGu(c)} ભાગ ${toGu(d)} = ${toGu(numerator)} ભાગ ${toGu(denominator)}`
  return { answer: `${toGu(numerator)} ભાગ ${toGu(denominator)}`, steps, equation, fraction: { numerator, denominator } }
}

function tableSolver(source) {
  const match = source.match(/(?:table|koṣṭak|કોષ્ટક|ની\s*કોષ્ટક)\s*(?:of|ની|નો)?\s*(\d+)|(\d+)\s*(?:ni|ની|નો)\s*(?:table|કોષ્ટક)/)
  if (!match) return null
  const value = Number(match[1] || match[2])
  const steps = Array.from({ length: 10 }, (_, index) => `${toGu(value)} × ${toGu(index + 1)} = ${toGu(value * (index + 1))}`)
  return { value, steps }
}

function percentSolver(source) {
  const direct = source.match(/(\d+(?:\.\d+)?)\s*%\s*(?:of|નો|ની|થી)\s*(\d+(?:\.\d+)?)/)
  if (direct) {
    const percent = Number(direct[1])
    const number = Number(direct[2])
    const result = percent / 100 * number
    return {
      answer: toGu(result),
      steps: [
        `${toGu(percent)} ટકા એટલે ${toGu(percent)} / ૧૦૦.`,
        `${toGu(number)} × ${toGu(percent)} / ૧૦૦ = ${toGu(result)}.`
      ],
      verify: `${toGu(result)} × ૧૦૦ / ${toGu(number)} = ${toGu(percent)} ટકા.`
    }
  }
  const reverse = source.match(/(\d+(?:\.\d+)?)\s*(?:of|નો|ની)\s*(\d+(?:\.\d+)?)\s*(?:percent|ટકા|%)/)
    || source.match(/(\d+(?:\.\d+)?)\s*(?:is\s*)?(?:what|કેટલા|કેટલી)\s*(?:percent|ટકា)\s*(?:of|નો|ની)\s*(\d+(?:\.\d+)?)/)
  if (reverse) {
    const part = Number(reverse[1])
    const whole = Number(reverse[2])
    if (whole === 0) return { invalid: true }
    const result = part / whole * 100
    return {
      answer: `${toGu(result)} ટકા`,
      steps: [
        `પ્રશ્ન: ${toGu(part)} એ ${toGu(whole)} નો કેટલો ભાગ છે?`,
        `${toGu(part)} / ${toGu(whole)} × ૧૦૦ = ${toGu(result)}.`
      ],
      verify: `${toGu(whole)} × ${toGu(result)} / ૧૦૦ = ${toGu(part)}.`
    }
  }
  return null
}

function shapeSolver(source) {
  const isArea = /area|ક્ષેત્રફળ/.test(source)
  const isPerimeter = /perimeter|પરિમિતિ/.test(source)
  if (!isArea && !isPerimeter) return null
  const values = numbers(source)
  if (!values.length) return null
  const isSquare = /square|ચોરસ/.test(source)
  const side = values[0]

  if (isSquare) {
    const result = isArea ? side * side : 4 * side
    return {
      answer: `${toGu(result)} એકમ${isArea ? 'નો વર્ગ' : ''}`,
      steps: [
        `ચોરસની એક બાજુ ${toGu(side)} એકમ છે.`,
        isArea
          ? `ક્ષેત્રફળ = બાજુ × બાજુ = ${toGu(side)} × ${toGu(side)} = ${toGu(result)}.`
          : `પરિમિતિ = ૪ × બાજુ = ૪ × ${toGu(side)} = ${toGu(result)}.`
      ],
      verify: isArea
        ? `${toGu(result)} / ${toGu(side)} = ${toGu(side)}.`
        : `${toGu(result)} / ૪ = ${toGu(side)}.`
    }
  }

  if (values.length < 2) return null
  const [length, width] = values
  const result = isArea ? length * width : 2 * (length + width)
  return {
    answer: `${toGu(result)} એકમ${isArea ? 'નો વર્ગ' : ''}`,
    steps: [
      `લંબાઈ ${toGu(length)} એકમ, પહોળાઈ ${toGu(width)} એકમ.`,
      isArea
        ? `ક્ષેત્રફળ = લંબાઈ × પહોળાઈ = ${toGu(length)} × ${toGu(width)} = ${toGu(result)}.`
        : `પરિમિતિ = ૨ × (લંબાઈ + પહોળાઈ) = ૨ × (${toGu(length)} + ${toGu(width)}) = ${toGu(result)}.`
    ],
    verify: isArea
      ? `${toGu(result)} / ${toGu(length)} = ${toGu(width)}.`
      : `${toGu(result)} / ૨ − ${toGu(length)} = ${toGu(width)}.`
  }
}

function wordSolver(source) {
  const values = numbers(source)
  if (values.length < 2) return null
  const [first, second] = values
  const has = /more|ધિક|વધારે|ખરીદ|આપ્ય|મળ્ય|total|કુલ/.test(source)
  const left = /left|બાકી|ખર્ચ|ગય|વાપર|ઓછ/.test(source)
  const each = /each|દરેક|સમાન|વહેંચ|ભાગ/.test(source)
  let op = '+'
  if (left) op = '-'
  else if (each && /how many|કેટલા|કુલ/.test(source)) op = '*'

  const operation = { '+': 'સંકલન', '-': 'વ્યવકલન', '*': 'ગુણાકાર' }[op]
  const result = op === '+' ? first + second : op === '-' ? first - second : first * second
  const detail = op === '+'
    ? `શરૂઆત ${toGu(first)}, પછી ${toGu(second)} વધારે: ${toGu(first)} + ${toGu(second)} = ${toGu(result)}.`
    : op === '-'
      ? `શરૂઆત ${toGu(first)}, ${toGu(second)} ઓછું: ${toGu(first)} − ${toGu(second)} = ${toGu(result)}.`
      : `દરેક ${toGu(first)}, એવા ${toGu(second)} જૂથ: ${toGu(first)} × ${toGu(second)} = ${toGu(result)}.`
  if (!has && !left && !each) return null

  return {
    answer: toGu(result),
    steps: [`પ્રશ્નમાં ${toGu(first)} અને ${toGu(second)} સંખ્યાઓ છે.`, detail],
    verify: op === '+'
      ? `${toGu(result)} − ${toGu(second)} = ${toGu(first)}.`
      : op === '-'
        ? `${toGu(result)} + ${toGu(second)} = ${toGu(first)}.`
        : `${toGu(result)} / ${toGu(second)} = ${toGu(first)}.`
  }
}

export function demoAnswer(input, grade) {
  const source = normalize(input)

  if (/\/\s*0\b|શૂન્ય\s*વડે/.test(source)) {
    return build({
      check: 'આ પ્રશ્ન શક્ય નથી',
      answer: 'શૂન્ય વડે ભાગ કરી શકાતો નથી',
      methods: [{ label: 'કારણ', steps: ['કોઈ સંખ્યાને ૦ વડે વહેંચી શકાતી નથી.', '૦ × ૫ = ૦ થાય, તેથી જવાબ મળતો નથી.'] }],
      verify: 'આ પ્રશ્ન અમાન્ય છે.',
      practice: '૨૦ ÷ ૪ નો જવાબ શું આવે?'
    })
  }

  const table = tableSolver(source)
  if (table) {
    return build({
      check: 'પ્રશ્ન સાચો છે',
      answer: `${toGu(table.value)} ની કોષ્ટક`,
      methods: [
        { label: 'વારંવાર સંકલન', steps: table.steps },
        { label: 'રીત', steps: [`${toGu(table.value)} ને ૧ થી ૧૦ સુધીના દરેક અંક વડે ગુણો.`] }
      ],
      verify: `${toGu(table.value)} × ૧ = ${toGu(table.value)}.`,
      practice: `${toGu(table.value + 1)} ની કોષ્ટક લખો.`
    })
  }

  const fraction = fractionSolver(source)
  if (fraction) {
    if (fraction.invalid) {
      return build({
        check: 'આ પ્રશ્ન શક્ય નથી',
        answer: 'શૂન્ય વડે ભાગ કરી શકાતો નથી',
        methods: [{ label: 'કારણ', steps: ['ભિન્નનો છેદ શૂન્ય હોઈ શકે નહીં.'] }],
        verify: 'પ્રશ્ન સુધારીને ફરીથી પૂછો.',
        practice: '૧/૨ + ૧/૪ નો જવાબ શું આવે?'
      })
    }
    return build({
      check: 'પ્રશ્ન સાચો છે',
      answer: fraction.answer,
      methods: [
        { label: 'ભિન્નની રીત', steps: fraction.steps },
        { label: 'ચકાસણી રીત', steps: [`${fraction.equation} સાચું છે.`] }
      ],
      visual: fraction.fraction ? `ભિન્ન પટ્ટી: ${toGu(fraction.fraction.numerator)} ભાગ ${toGu(fraction.fraction.denominator)}` : null,
      verify: `${fraction.equation} સાચું છે.`,
      practice: '૧/૩ + ૧/૬ નો જવાબ શું આવે?'
    })
  }

  const percent = percentSolver(source)
  if (percent) {
    if (percent.invalid) {
      return build({
        check: 'આ પ્રશ્ન શક્ય નથી',
        answer: 'શૂન્ય વડે ટકા કાઢી શકાતા નથી',
        methods: [{ label: 'કારણ', steps: ['આખી સંખ્યા શૂન્ય હોઈ શકે નહીં.'] }],
        verify: 'પ્રશ્ન સુધારીને ફરીથી પૂછો.',
        practice: '૨૦૦ નો ૧૫ ટકા કેટલો?'
      })
    }
    return build({
      check: 'પ્રશ્ન સાચો છે',
      answer: percent.answer,
      methods: [{ label: 'ટકાની રીત', steps: percent.steps }],
      verify: percent.verify,
      practice: '૩૦૦ નો ૨૫ ટકા કેટલો?'
    })
  }

  const shape = shapeSolver(source)
  if (shape) {
    return build({
      check: 'પ્રશ્ન સાચો છે',
      answer: shape.answer,
      methods: [{ label: 'સૂત્ર', steps: shape.steps }],
      verify: shape.verify,
      practice: '૮ એકમ લંબાઈ અને ૫ એકમ પહોળાઈના લંબચોરસનું ક્ષેત્રફળ કેટલું?'
    })
  }

  const expression = expressionSolver(source)
  if (expression) {
    const equation = source.replace(/\s+/g, ' ').replace(/\d/g, (digit) => GU_DIGITS[Number(digit)])
    return build({
      check: 'પ્રશ્ન સાચો છે',
      answer: toGu(expression.value),
      methods: [
        { label: 'ક્રમ અનુસાર', steps: expression.steps },
        { label: 'એક લાઈનમાં', steps: [`${equation} = ${toGu(expression.value)}.`] }
      ],
      visual: 'સંખ્યા રેખા: અંતિમ બિંદુ ' + toGu(expression.value),
      verify: `${toGu(expression.value)} સુધી પહોંચવા માટે ઉપરના પગલાં ફરીથી ગણો.`,
      practice: '૧૨ + ૭ × ૨ − ૪ નો જવાબ શું આવે?'
    })
  }

  const word = wordSolver(source)
  if (word) {
    return build({
      check: 'પ્રશ્ન સાચો છે',
      answer: word.answer,
      methods: [{ label: 'વાર્તા પ્રશ્ન', steps: word.steps }],
      verify: word.verify,
      practice: 'એક બોક્સમાં ૧૫ પેન છે, એવા ૩ બોક્સ છે. કુલ કેટલી પેન?'
    })
  }

  if (!/\d|ગણિત|આંકડા| maths| math|addition|subtraction|multiply|divide|fraction|percent|area|table/i.test(source)) {
    return build({
      check: 'આ ગણિતનો પ્રશ્ન નથી',
      answer: 'હું ફક્ત ગણિતના પ્રશ્નો જ સમજાવું છું',
      methods: [{ label: 'સૂચન', steps: [`ધોરણ ${toGu(grade)} ના ગણિતનો કોઈ પ્રશ્ન પૂછો.`] }],
      verify: 'ગણિતના પ્રશ્નમાં સંખ્યાઓ અને ગણતરી હોય છે.',
      practice: '૧૨ + ૭ નો જવાબ શું આવે?'
    })
  }

  return build({
    check: 'પ્રશ્ન સ્પષ્ટ નથી',
    answer: 'કૃપા કરીને પ્રશ્ન ફરીથી લખો',
    methods: [
      { label: 'સૂચન', steps: [
        'સંખ્યાઓ સાથેનો ગણિતનો પ્રશ્ન લખો.',
        'ઉદાહરણ: ૧૨ + ૭, ૧/૨ + ૧/૪, ૨૦૦ નો ૧૫ ટકા, ૭ ની કોષ્ટક.'
      ] }
    ],
    verify: 'પ્રશ્નમાં જરૂરી આંકડા હોવા જોઈએ.',
    practice: `ધોરણ ${toGu(grade)} માટે: ૧૨ + ૭ નો જવાબ શું આવે?`
  })
}
