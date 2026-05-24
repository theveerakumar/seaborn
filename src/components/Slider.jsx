import { useState, useId } from 'react'

function clamp(v, min, max) { return Math.min(max, Math.max(min, v)) }
function snap(v, min, step) { return Math.round((v - min) / step) * step + min }

export default function Slider({ label, min, max, step, value, onChange, formatValue, prefix = '', suffix = '', ticks, presets }) {
  const uid = useId()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')

  const display = prefix + formatValue(value) + suffix

  const startEdit = () => {
    setDraft(String(value))
    setEditing(true)
  }

  const commitEdit = () => {
    setEditing(false)
    const parsed = parseInt(draft.replace(/[,₹\s%]/g, ''), 10)
    if (isNaN(parsed)) return
    onChange(snap(clamp(parsed, min, max), min, step))
  }

  return (
    <label>
      {label}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(+e.target.value)}
        list={ticks ? uid : undefined}
      />
      {ticks && (
        <datalist id={uid}>
          {ticks.map(t => <option key={t.value} value={t.value} label={t.label} />)}
        </datalist>
      )}
      <div className="slider-value-row">
        {editing ? (
          <input
            className="slider-text-input"
            type="text"
            value={draft}
            onChange={e => setDraft(e.target.value)}
            onBlur={commitEdit}
            onKeyDown={e => e.key === 'Enter' && e.target.blur()}
            autoFocus
          />
        ) : (
          <span className="value slider-clickable" onClick={startEdit}>{display}</span>
        )}
      </div>
      {presets && (
        <div className="presets">
          {presets.map(p => (
            <button key={p.value} className={`preset-btn${value === p.value ? ' active' : ''}`} onClick={() => onChange(p.value)}>{p.label}</button>
          ))}
        </div>
      )}
    </label>
  )
}
