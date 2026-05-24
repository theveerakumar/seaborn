import { useState, useMemo } from 'react'
import Slider from './Slider'
import TooltipLabel from './TooltipLabel'

export default function EmiCalculator() {
  const [amount, setAmount] = useState(3000000)
  const [rate, setRate] = useState(8.5)
  const [tenure, setTenure] = useState(20)
  const [showTable, setShowTable] = useState(false)

  const monthlyRate = rate / 12 / 100
  const months = tenure * 12
  const emi = monthlyRate
    ? Math.round(amount * monthlyRate * Math.pow(1 + monthlyRate, months) / (Math.pow(1 + monthlyRate, months) - 1))
    : Math.round(amount / months)
  const totalPayment = emi * months
  const totalInterest = totalPayment - amount

  const format = (n) => new Intl.NumberFormat('en-IN').format(Math.round(n))

  const amortization = useMemo(() => {
    const rows = []
    let balance = amount

    for (let y = 1; y <= tenure; y++) {
      let yearInterest = 0
      let yearPrincipal = 0
      const opening = balance

      for (let m = 1; m <= 12; m++) {
        if (balance <= 0) break
        const interest = balance * monthlyRate
        const principal = emi - interest
        yearInterest += interest
        yearPrincipal += principal
        balance -= principal
        if (balance < 0) balance = 0
      }

      rows.push({ year: y, opening, emi: emi * 12, interest: yearInterest, principal: yearPrincipal, closing: balance })
      if (balance <= 0) break
    }

    return rows
  }, [amount, rate, tenure, monthlyRate, emi])

  return (
    <div className="calculator">
      <h2>EMI Calculator</h2>
      <div className="inputs">
        <Slider label="Loan Amount (₹)" min={100000} max={50000000} step={100000} value={amount} onChange={setAmount} formatValue={format} prefix="₹"
          ticks={[{ value: 1000000, label: '10L' }, { value: 10000000, label: '1Cr' }, { value: 30000000, label: '3Cr' }]}
          presets={[{ label: '₹5L', value: 500000 }, { label: '₹10L', value: 1000000 }, { label: '₹25L', value: 2500000 }, { label: '₹50L', value: 5000000 }, { label: '₹1Cr', value: 10000000 }]}
        />
        <Slider label="Interest Rate (%)" min={1} max={20} step={0.1} value={rate} onChange={setRate} formatValue={v => String(v)} suffix="%"
          ticks={[{ value: 4, label: '4%' }, { value: 8, label: '8%' }, { value: 12, label: '12%' }, { value: 16, label: '16%' }]}
          presets={[{ label: '6%', value: 6 }, { label: '7%', value: 7 }, { label: '8.5%', value: 8.5 }, { label: '10%', value: 10 }, { label: '12%', value: 12 }]}
        />
        <Slider label="Tenure (years)" min={1} max={30} step={1} value={tenure} onChange={setTenure} formatValue={v => String(v)} suffix=" yrs"
          ticks={[{ value: 5, label: '5' }, { value: 10, label: '10' }, { value: 15, label: '15' }, { value: 20, label: '20' }, { value: 25, label: '25' }]}
          presets={[{ label: '5 yrs', value: 5 }, { label: '10 yrs', value: 10 }, { label: '15 yrs', value: 15 }, { label: '20 yrs', value: 20 }, { label: '30 yrs', value: 30 }]}
        />
      </div>
      <div className="results">
        <div className="result-card highlight"><TooltipLabel label="Monthly EMI" tip="Equated Monthly Installment — the fixed amount you pay each month to fully repay the loan." /><span className="value">₹{format(emi)}</span></div>
        <div className="result-card"><TooltipLabel label="Total Interest" tip="The total interest paid over the entire loan tenure, on top of the principal." /><span className="value">₹{format(totalInterest)}</span></div>
        <div className="result-card"><TooltipLabel label="Total Payment" tip="Principal + Total Interest — the overall amount you will have paid by the end of tenure." /><span className="value">₹{format(totalPayment)}</span></div>
      </div>

      <div className="table-toggle">
        <button className="table-toggle-btn" onClick={() => setShowTable(!showTable)} type="button">
          {showTable ? 'Hide' : 'Show'} Amortization Schedule
        </button>
      </div>

      {showTable && (
        <div className="amortization-table-wrap">
          <table className="amortization-table">
            <thead>
              <tr>
                <th>Year</th>
                <th>Opening (₹)</th>
                <th>EMI (₹)</th>
                <th>Interest (₹)</th>
                <th>Principal (₹)</th>
                <th>Closing (₹)</th>
              </tr>
            </thead>
            <tbody>
              {amortization.map(r => (
                <tr key={r.year}>
                  <td>{r.year}</td>
                  <td>{format(r.opening)}</td>
                  <td>{format(r.emi)}</td>
                  <td>{format(r.interest)}</td>
                  <td>{format(r.principal)}</td>
                  <td>{format(r.closing)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
