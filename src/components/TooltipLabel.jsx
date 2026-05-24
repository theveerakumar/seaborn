import { useState } from 'react'

export default function TooltipLabel({ label, tip }) {
  const [open, setOpen] = useState(false)

  return (
    <span className="tooltip-label">
      <span className="label-text">{label}</span>
      <button
        className="tooltip-trigger"
        onClick={() => setOpen(!open)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        aria-label={`Info about ${label}`}
        type="button"
      >
        ?
      </button>
      {open && <span className="tooltip-popover" role="tooltip">{tip}</span>}
    </span>
  )
}
