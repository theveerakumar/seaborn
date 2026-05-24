import { useState } from 'react'
import Slider from './Slider'
import TooltipLabel from './TooltipLabel'

const regions = {
  mumbai: { label: 'Mumbai', rent: 50000, price: 15000000 },
  delhi: { label: 'Delhi NCR', rent: 35000, price: 10000000 },
  bangalore: { label: 'Bangalore', rent: 35000, price: 9500000 },
  hyderabad: { label: 'Hyderabad', rent: 30000, price: 8500000 },
  pune: { label: 'Pune', rent: 28000, price: 8000000 },
  chennai: { label: 'Chennai', rent: 25000, price: 7500000 },
  kolkata: { label: 'Kolkata', rent: 20000, price: 6000000 },
  ahmedabad: { label: 'Ahmedabad', rent: 20000, price: 6000000 },
  jaipur: { label: 'Jaipur', rent: 15000, price: 5000000 },
}

export default function RentalYield() {
  const [region, setRegion] = useState('')
  const [price, setPrice] = useState(5000000)
  const [rent, setRent] = useState(25000)
  const [expenses, setExpenses] = useState(10)

  const selectRegion = (e) => {
    const key = e.target.value
    if (!key) return
    const r = regions[key]
    setRegion(key)
    setPrice(r.price)
    setRent(r.rent)
  }

  const annualRent = rent * 12
  const annualExpenses = price * (expenses / 100)
  const netAnnualIncome = annualRent - annualExpenses
  const grossYield = ((annualRent / price) * 100).toFixed(2)
  const netYield = ((netAnnualIncome / price) * 100).toFixed(2)
  const monthlyCashflow = (netAnnualIncome / 12).toFixed(0)

  const format = (n) => new Intl.NumberFormat('en-IN').format(Math.round(n))

  const getVerdict = () => {
    const y = parseFloat(grossYield)
    if (y < 3) return { label: 'Expensive', color: '#ef4444', msg: 'Property is overvalued relative to rental income. Low rental yield suggests poor investment return.' }
    if (y < 6) return { label: 'Fair', color: '#f59e0b', msg: 'Property is reasonably priced. Average rental yield typical for stable markets.' }
    return { label: 'Cheap', color: '#22c55e', msg: 'Property is undervalued relative to rental income. High rental yield indicates good investment potential.' }
  }

  const verdict = getVerdict()

  return (
    <div className="calculator">
      <div className="header-row">
        <h2>Rental Yield Calculator</h2>
        <span className={`verdict-badge verdict-${verdict.label.toLowerCase()}`} style={{ background: verdict.color }}>
          {verdict.label}
        </span>
      </div>
      <div className="inputs">
        <label>Select Region
          <select className="region-select" value={region} onChange={selectRegion}>
            <option value="">— Select a city for typical rent —</option>
            {Object.entries(regions).map(([key, r]) => (
              <option key={key} value={key}>{r.label}</option>
            ))}
          </select>
        </label>
        <Slider label="Property Price (₹)" min={500000} max={50000000} step={100000} value={price} onChange={setPrice} formatValue={format} prefix="₹"
          ticks={[{ value: 500000, label: '5L' }, { value: 5000000, label: '50L' }, { value: 10000000, label: '1Cr' }, { value: 30000000, label: '3Cr' }]}
          presets={[{ label: '₹10L', value: 1000000 }, { label: '₹25L', value: 2500000 }, { label: '₹50L', value: 5000000 }, { label: '₹1Cr', value: 10000000 }, { label: '₹2Cr', value: 20000000 }]}
        />
        <Slider label="Monthly Rent (₹)" min={5000} max={500000} step={1000} value={rent} onChange={setRent} formatValue={format} prefix="₹"
          ticks={[{ value: 5000, label: '5K' }, { value: 50000, label: '50K' }, { value: 100000, label: '1L' }, { value: 300000, label: '3L' }]}
          presets={[{ label: '₹10K', value: 10000 }, { label: '₹25K', value: 25000 }, { label: '₹50K', value: 50000 }, { label: '₹1L', value: 100000 }, { label: '₹2L', value: 200000 }]}
        />
        <Slider label="Annual Expenses (% of property value)" min={1} max={30} step={0.5} value={expenses} onChange={setExpenses} formatValue={v => String(v)} suffix="%"
          ticks={[{ value: 5, label: '5%' }, { value: 10, label: '10%' }, { value: 15, label: '15%' }, { value: 20, label: '20%' }, { value: 30, label: '30%' }]}
          presets={[{ label: '5%', value: 5 }, { label: '10%', value: 10 }, { label: '15%', value: 15 }, { label: '20%', value: 20 }, { label: '30%', value: 30 }]}
        />
      </div>
      <div className="results">
        <div className="result-card"><TooltipLabel label="Gross Rental Yield" tip="Annual rent as a percentage of property price, before deducting expenses." /><span className="value">{grossYield}%</span></div>
        <div className="result-card"><TooltipLabel label="Net Rental Yield" tip="Annual rent minus expenses, as a percentage of property price." /><span className="value">{netYield}%</span></div>
        <div className="result-card"><TooltipLabel label="Annual Rent" tip="Total rent collected in a year before expenses." /><span className="value">₹{format(annualRent)}</span></div>
        <div className="result-card"><TooltipLabel label="Annual Expenses" tip="Yearly costs including maintenance, property tax, insurance, and repairs." /><span className="value">₹{format(annualExpenses)}</span></div>
        <div className="result-card"><TooltipLabel label="Monthly Cash Flow" tip="Net monthly income from the property after expenses." /><span className="value">₹{format(monthlyCashflow)}</span></div>
        <div className="result-card verdict" style={{ borderColor: verdict.color }}>
          <TooltipLabel label="Verdict" tip="An assessment of whether the property is overvalued or undervalued based on rental yield." />
          <span className="value" style={{ color: verdict.color }}>{verdict.msg}</span>
        </div>
      </div>
    </div>
  )
}
