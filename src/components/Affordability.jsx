import { useState } from 'react'
import Slider from './Slider'
import TooltipLabel from './TooltipLabel'

export default function Affordability() {
  const [income, setIncome] = useState(80000)
  const [existingEmi, setExistingEmi] = useState(0)
  const [rate, setRate] = useState(8.5)
  const [tenure, setTenure] = useState(20)
  const [downPayment, setDownPayment] = useState(500000)

  const monthlyRate = rate / 12 / 100
  const months = tenure * 12
  const maxEmi = income * 0.5 - existingEmi
  const maxLoan = maxEmi > 0 && monthlyRate > 0
    ? Math.round(maxEmi * (Math.pow(1 + monthlyRate, months) - 1) / (monthlyRate * Math.pow(1 + monthlyRate, months)))
    : 0
  const affordablePrice = maxLoan + downPayment
  const actualEmi = maxLoan > 0 && monthlyRate > 0
    ? Math.round(maxLoan * monthlyRate * Math.pow(1 + monthlyRate, months) / (Math.pow(1 + monthlyRate, months) - 1))
    : 0

  const format = (n) => new Intl.NumberFormat('en-IN').format(Math.round(n))

  return (
    <div className="calculator">
      <h2>Affordability Calculator</h2>
      <p className="subtitle">How much house or car can you afford?</p>
      <div className="inputs">
        <Slider label="Monthly Income (₹)" min={20000} max={500000} step={5000} value={income} onChange={setIncome} formatValue={format} prefix="₹"
          ticks={[{ value: 50000, label: '50K' }, { value: 100000, label: '1L' }, { value: 200000, label: '2L' }, { value: 500000, label: '5L' }]}
          presets={[{ label: '₹30K', value: 30000 }, { label: '₹50K', value: 50000 }, { label: '₹80K', value: 80000 }, { label: '₹1L', value: 100000 }, { label: '₹2L', value: 200000 }]}
        />
        <Slider label="Existing EMIs (₹)" min={0} max={200000} step={1000} value={existingEmi} onChange={setExistingEmi} formatValue={format} prefix="₹"
          ticks={[{ value: 0, label: '0' }, { value: 50000, label: '50K' }, { value: 100000, label: '1L' }, { value: 150000, label: '1.5L' }, { value: 200000, label: '2L' }]}
          presets={[{ label: '₹0', value: 0 }, { label: '₹25K', value: 25000 }, { label: '₹50K', value: 50000 }, { label: '₹1L', value: 100000 }, { label: '₹2L', value: 200000 }]}
        />
        <Slider label="Interest Rate (%)" min={1} max={20} step={0.1} value={rate} onChange={setRate} formatValue={v => String(v)} suffix="%"
          ticks={[{ value: 4, label: '4%' }, { value: 8, label: '8%' }, { value: 12, label: '12%' }, { value: 16, label: '16%' }]}
          presets={[{ label: '6%', value: 6 }, { label: '7%', value: 7 }, { label: '8.5%', value: 8.5 }, { label: '10%', value: 10 }, { label: '12%', value: 12 }]}
        />
        <Slider label="Loan Tenure (years)" min={1} max={30} step={1} value={tenure} onChange={setTenure} formatValue={v => String(v)} suffix=" yrs"
          ticks={[{ value: 5, label: '5' }, { value: 10, label: '10' }, { value: 15, label: '15' }, { value: 20, label: '20' }, { value: 25, label: '25' }]}
          presets={[{ label: '10 yrs', value: 10 }, { label: '15 yrs', value: 15 }, { label: '20 yrs', value: 20 }, { label: '25 yrs', value: 25 }, { label: '30 yrs', value: 30 }]}
        />
        <Slider label="Down Payment Available (₹)" min={0} max={10000000} step={50000} value={downPayment} onChange={setDownPayment} formatValue={format} prefix="₹"
          ticks={[{ value: 0, label: '0' }, { value: 2000000, label: '20L' }, { value: 5000000, label: '50L' }, { value: 10000000, label: '1Cr' }]}
          presets={[{ label: '₹0', value: 0 }, { label: '₹2L', value: 200000 }, { label: '₹5L', value: 500000 }, { label: '₹10L', value: 1000000 }, { label: '₹20L', value: 2000000 }]}
        />
      </div>
      <div className="results">
        <div className="result-card highlight"><TooltipLabel label="Maximum Affordable Price" tip="The maximum property value you can afford based on your income, existing EMIs, and down payment." /><span className="value">₹{format(affordablePrice)}</span></div>
        <div className="result-card"><TooltipLabel label="Max Loan Amount" tip="The maximum loan a bank would likely approve, assuming 50% of your income goes to EMIs." /><span className="value">₹{format(maxLoan)}</span></div>
        <div className="result-card"><TooltipLabel label="Down Payment" tip="The upfront amount you pay from your savings toward the property." /><span className="value">₹{format(downPayment)}</span></div>
        <div className="result-card"><TooltipLabel label="Monthly EMI" tip="The estimated monthly payment on the loan amount at the given interest rate and tenure." /><span className="value">₹{format(actualEmi)}</span></div>
      </div>
    </div>
  )
}
