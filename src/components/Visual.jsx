import React from 'react'

const FENCE = /```json-chart\s*([\s\S]*?)```/g

export function extractCharts(text) {
  const charts = []
  for (const match of String(text || '').matchAll(FENCE)) {
    try {
      charts.push(JSON.parse(match[1].trim()))
    } catch {
      continue
    }
  }
  return charts.slice(0, 2)
}

export function stripCharts(text) {
  return String(text || '').replace(FENCE, '').trim()
}

function NumberLine({ chart }) {
  const from = Number(chart.from ?? 0)
  const to = Number(chart.to ?? 10)
  const span = Math.max(1, to - from)
  const step = Math.max(1, Math.ceil(span / 12))
  const ticks = []
  for (let value = from; value <= to; value += step) ticks.push(value)
  const x = (value) => 45 + ((value - from) / span) * 510
  const highlighted = Array.isArray(chart.highlight) ? chart.highlight : []

  return (
    <svg viewBox="0 0 600 120" role="img" aria-label={chart.title || 'સંખ્યા રેખા'}>
      <line x1="45" y1="65" x2="555" y2="65" stroke="#2b6cb0" strokeWidth="3" />
      <polygon points="555,65 543,59 543,71" fill="#2b6cb0" />
      {ticks.map((value) => (
        <g key={value}>
          <line x1={x(value)} y1="58" x2={x(value)} y2="72" stroke="#2b6cb0" strokeWidth="2" />
          <text x={x(value)} y="92" textAnchor="middle" fontSize="14" fill="#1a365d">{value}</text>
        </g>
      ))}
      {highlighted.map((value, index) => (
        <circle key={`${value}-${index}`} cx={x(Number(value))} cy="65" r="9" fill="#dd6b20" opacity="0.85" />
      ))}
      {chart.title && <text x="300" y="24" textAnchor="middle" fontSize="16" fill="#1a365d">{chart.title}</text>}
    </svg>
  )
}

function FractionBar({ chart }) {
  const numerator = Math.max(0, Number(chart.numerator ?? 0))
  const denominator = Math.max(1, Math.min(20, Number(chart.denominator ?? 2)))
  const width = 520 / denominator

  return (
    <svg viewBox="0 0 600 130" role="img" aria-label={chart.label || 'ભિન્ન પટ્ટી'}>
      {Array.from({ length: denominator }, (_, index) => (
        <rect
          key={index}
          x={40 + index * width}
          y="45"
          width={width - 3}
          height="48"
          fill={index < numerator ? '#4c9be8' : '#e2e8f0'}
          stroke="#1a365d"
          strokeWidth="2"
        />
      ))}
      {chart.label && <text x="300" y="25" textAnchor="middle" fontSize="16" fill="#1a365d">{chart.label}</text>}
    </svg>
  )
}

function Grid({ chart }) {
  const rows = Math.max(1, Math.min(10, Number(chart.rows ?? 2)))
  const cols = Math.max(1, Math.min(12, Number(chart.cols ?? 5)))
  const filled = Number(chart.filled ?? 0)
  const size = Math.min(46, 480 / cols)

  return (
    <svg viewBox="0 0 600 140" role="img" aria-label={chart.label || 'ગ્રિડ' }>
      {Array.from({ length: rows }, (_, row) =>
        Array.from({ length: cols }, (_, col) => {
          const index = row * cols + col
          return (
            <rect
              key={`${row}-${col}`}
              x={40 + col * size}
              y={25 + row * size}
              width={size - 4}
              height={size - 4}
              fill={index < filled ? '#68d391' : '#f7fafc'}
              stroke="#1a365d"
              strokeWidth="2"
            />
          )
        })
      )}
      {chart.label && <text x="300" y="135" textAnchor="middle" fontSize="15" fill="#1a365d">{chart.label}</text>}
    </svg>
  )
}

function BarChart({ chart }) {
  const labels = Array.isArray(chart.labels) ? chart.labels.slice(0, 8) : []
  const values = Array.isArray(chart.values) ? chart.values.slice(0, 8).map(Number) : []
  const max = Math.max(1, ...values)
  const width = Math.min(70, 480 / Math.max(1, labels.length))

  return (
    <svg viewBox="0 0 600 200" role="img" aria-label={chart.title || 'આલેખ'}>
      <line x1="45" y1="165" x2="560" y2="165" stroke="#1a365d" strokeWidth="2" />
      {labels.map((label, index) => {
        const height = (Number(values[index]) || 0) / max * 120
        return (
          <g key={`${label}-${index}`}>
            <rect x={55 + index * width} y={165 - height} width={width - 12} height={height} fill="#4c9be8" />
            <text x={55 + index * width + (width - 12) / 2} y="185" textAnchor="middle" fontSize="13" fill="#1a365d">{label}</text>
            <text x={55 + index * width + (width - 12) / 2} y={158 - height} textAnchor="middle" fontSize="13" fill="#1a365d">{values[index]}</text>
          </g>
        )
      })}
      {chart.title && <text x="300" y="20" textAnchor="middle" fontSize="16" fill="#1a365d">{chart.title}</text>}
    </svg>
  )
}

function Table({ chart }) {
  const headers = Array.isArray(chart.headers) ? chart.headers : []
  const rows = Array.isArray(chart.rows) ? chart.rows : []
  return (
    <table className="visual-table">
      {headers.length > 0 && (
        <thead><tr>{headers.map((header, index) => <th key={index}>{header}</th>)}</tr></thead>
      )}
      <tbody>
        {rows.map((row, rowIndex) => (
          <tr key={rowIndex}>
            {(Array.isArray(row) ? row : [row]).map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Shape({ chart }) {
  const sides = Array.isArray(chart.sides) ? chart.sides.slice(0, 6) : []
  return (
    <svg viewBox="0 0 600 220" role="img" aria-label={chart.name || 'આકૃતિ'}>
      <rect x="150" y="55" width="300" height="110" fill="#ebf8ff" stroke="#1a365d" strokeWidth="3" />
      <text x="300" y="122" textAnchor="middle" fontSize="18" fill="#1a365d">{chart.name || ''}</text>
      {sides.map((side, index) => (
        <text key={index} x="300" y={150 + index * 18} textAnchor="middle" fontSize="14" fill="#2c7a7b">
          {side?.label}: {side?.value}
        </text>
      ))}
      {chart.note && <text x="300" y="28" textAnchor="middle" fontSize="14" fill="#1a365d">{chart.note}</text>}
    </svg>
  )
}

function PlaceValue({ chart }) {
  const columns = Array.isArray(chart.columns) && chart.columns.length ? chart.columns : ['સો', 'દશ', 'એક']
  const digits = String(chart.number ?? '').replace(/\D/g, '').slice(-columns.length).split('')
  return (
    <svg viewBox="0 0 600 130" role="img" aria-label="સ્થાન મૂલ્ય કોષ્ટક">
      {columns.map((column, index) => {
        const digit = digits[digits.length - columns.length + index] ?? ''
        return (
          <g key={index}>
            <rect x={55 + index * 165} y="35" width="150" height="60" fill="#f7fafc" stroke="#1a365d" strokeWidth="2" />
            <text x={130 + index * 165} y="60" textAnchor="middle" fontSize="14" fill="#2c7a7b">{column}</text>
            <text x={130 + index * 165} y="86" textAnchor="middle" fontSize="22" fill="#1a365d">{digit}</text>
          </g>
        )
      })}
    </svg>
  )
}

function Pictograph({ chart }) {
  const rows = Array.isArray(chart.rows) ? chart.rows.slice(0, 6) : []
  return (
    <svg viewBox="0 0 600 180" role="img" aria-label={chart.title || 'ચિત્રલેખ'}>
      {chart.key && <text x="30" y="25" fontSize="14" fill="#1a365d">{chart.key}</text>}
      {rows.map((row, index) => {
        const count = Math.max(0, Math.min(10, Number(row?.count ?? 0)))
        return (
          <g key={index}>
            <text x="30" y={60 + index * 26} fontSize="14" fill="#1a365d">{row?.label}</text>
            {Array.from({ length: count }, (_, dot) => (
              <circle key={dot} cx={150 + dot * 28} cy={55 + index * 26} r="8" fill="#dd6b20" />
            ))}
          </g>
        )
      })}
    </svg>
  )
}

const RENDERERS = {
  number_line: NumberLine,
  fraction_bar: FractionBar,
  grid: Grid,
  table: Table,
  bar_chart: BarChart,
  pictograph: Pictograph,
  shape: Shape,
  place_value: PlaceValue
}

export default function Visual({ chart }) {
  const Renderer = RENDERERS[chart?.type]
  if (!Renderer) return <pre className="visual-json">{JSON.stringify(chart, null, 2)}</pre>
  return (
    <div className="visual-card">
      <Renderer chart={chart} />
    </div>
  )
}
