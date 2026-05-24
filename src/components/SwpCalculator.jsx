import { useState, useMemo } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ReferenceLine, ResponsiveContainer, CartesianGrid } from 'recharts'
import Slider from './Slider'
import TooltipLabel from './TooltipLabel'

function computeSwp(inv, ret, wd, dur, mode, inflEnabled, inflRate) {
  const mr = ret / 12 / 100
  const ir = inflEnabled ? inflRate / 12 / 100 : 0
  const wf = (w, m) => inflEnabled ? Math.round(w * Math.pow(1 + ir, m - 1)) : w

  if (mode === 'target') {
    const n = dur * 12
    let baseW

    if (inflEnabled && mr !== ir) {
      const q = (1 + ir) / (1 + mr)
      baseW = Math.round(inv * (1 - q) / (1 - Math.pow(q, n)))
    } else if (inflEnabled) {
      baseW = Math.round(inv / n)
    } else {
      baseW = mr > 0
        ? Math.round(inv * mr * Math.pow(1 + mr, n) / (Math.pow(1 + mr, n) - 1))
        : Math.round(inv / n)
    }

    let balance = inv, cumW = 0
    const yearly = [{ year: 0, balance: inv, withdrawn: 0 }]

    for (let m = 1; m <= n; m++) {
      const w = wf(baseW, m)
      cumW += w
      balance = balance * (1 + mr) - w
      if (m % 12 === 0) yearly.push({ year: m / 12, balance: Math.max(0, balance), withdrawn: cumW })
    }

    return { withdrawal: baseW, totalWithdrawn: cumW, finalBalance: Math.max(0, balance), chartData: yearly, nominalChartData: null, perpetual: false, monthlyReturn: inv * mr }
  }

  const maxMonths = 50 * 12
  const chartProjectionYears = 30
  let balance = inv, cumW = 0, monthsSurvived = 0
  const yearly = [{ year: 0, balance: inv, withdrawn: 0 }]
  let nominalChartData = null
  if (inflEnabled) nominalChartData = [{ year: 0, balance: inv }]

  const isPerpetual = !inflEnabled && mr * inv >= wd

  if (isPerpetual) {
    for (let m = 1; m <= chartProjectionYears * 12; m++) {
      cumW += wd
      balance = balance * (1 + mr) - wd
      if (m % 12 === 0) yearly.push({ year: m / 12, balance, withdrawn: cumW })
    }
    return { withdrawal: wd, lifespan: Infinity, totalWithdrawn: cumW, finalBalance: balance, chartData: yearly, nominalChartData: null, perpetual: true, monthlyReturn: inv * mr }
  }

  let nominalBalance = inv
  for (let m = 1; m <= maxMonths; m++) {
    const w = wf(wd, m)
    cumW += w
    balance = balance * (1 + mr) - w
    if (balance <= 0) break
    monthsSurvived = m
    if (inflEnabled) nominalBalance = nominalBalance * (1 + mr) - wd
    if (m % 12 === 0) {
      yearly.push({ year: m / 12, balance, withdrawn: cumW })
      if (inflEnabled) nominalChartData.push({ year: m / 12, balance: Math.max(0, nominalBalance) })
    }
  }

  if (monthsSurvived % 12 !== 0) {
    yearly.push({ year: monthsSurvived / 12, balance: 0, withdrawn: cumW })
    if (inflEnabled) nominalChartData.push({ year: monthsSurvived / 12, balance: Math.max(0, nominalBalance) })
  }

  return { withdrawal: wd, lifespan: monthsSurvived, totalWithdrawn: cumW, finalBalance: Math.max(0, balance), chartData: yearly, nominalChartData, perpetual: false, monthlyReturn: inv * mr }
}

export default function SwpCalculator() {
  const [mode, setMode] = useState('forward')
  const [investment, setInvestment] = useState(1000000)
  const [returnRate, setReturnRate] = useState(12)
  const [withdrawal, setWithdrawal] = useState(10000)
  const [targetDuration, setTargetDuration] = useState(20)
  const [inflationEnabled, setInflationEnabled] = useState(false)
  const [inflationRate, setInflationRate] = useState(6)
  const [showSwpTable, setShowSwpTable] = useState(false)
  const [compareEnabled, setCompareEnabled] = useState(false)
  const [invB, setInvB] = useState(500000)
  const [retB, setRetB] = useState(10)
  const [wdB, setWdB] = useState(15000)
  const [durB, setDurB] = useState(15)

  const format = (n) => new Intl.NumberFormat('en-IN').format(Math.round(n))

  const result = useMemo(() =>
    computeSwp(investment, returnRate, withdrawal, targetDuration, mode, inflationEnabled, inflationRate),
    [investment, returnRate, withdrawal, targetDuration, mode, inflationEnabled, inflationRate]
  )

  const resultB = useMemo(() =>
    compareEnabled
      ? computeSwp(invB, retB, wdB, durB, mode, inflationEnabled, inflationRate)
      : null,
    [compareEnabled, invB, retB, wdB, durB, mode, inflationEnabled, inflationRate]
  )

  const displayYears = result.perpetual ? '∞' : Math.floor(result.lifespan / 12)
  const displayMonths = result.perpetual ? '' : result.lifespan % 12
  const monthlyReturnVal = result.monthlyReturn
  const sustainable = result.perpetual || monthlyReturnVal >= (mode === 'target' ? result.withdrawal : withdrawal)

  const rB = resultB
  const dYB = rB && (rB.perpetual ? '∞' : Math.floor(rB.lifespan / 12))
  const dMB = rB && (rB.perpetual ? '' : rB.lifespan % 12)

  const invLineLabel = compareEnabled ? { value: `A: ₹${format(investment)} / B: ₹${format(invB)}`, fill: '#f59e0b', fontSize: 10, position: 'right' } : { value: 'Initial Investment', fill: '#f59e0b', fontSize: 11, position: 'right' }

  return (
    <div className="calculator">
      <h2>SWP Calculator</h2>
      <p className="subtitle">Systematic Withdrawal Plan — how long will your corpus last?</p>

      <div className="mode-toggle" role="radiogroup" aria-label="SWP calculator mode">
        <button className={`mode-btn${mode === 'forward' ? ' active' : ''}`} role="radio" aria-checked={mode === 'forward'} onClick={() => setMode('forward')}>Forward Mode</button>
        <button className={`mode-btn${mode === 'target' ? ' active' : ''}`} role="radio" aria-checked={mode === 'target'} onClick={() => setMode('target')}>Target Mode</button>
      </div>

      <div className="compare-section">
        <div className="compare-header">
          <label className="inflation-toggle-label">Compare Scenarios</label>
          <button className={`toggle-btn${compareEnabled ? ' active' : ''}`} onClick={() => setCompareEnabled(!compareEnabled)} role="switch" aria-checked={compareEnabled} type="button">
            {compareEnabled ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      <div className={`scenarios ${compareEnabled ? 'compare' : ''}`}>
        <div className="scenario-a">
          <div className="scenario-label">Scenario A</div>
          <div className="inputs">
            <Slider label="Investment (₹)" min={5000} max={50000000} step={50000} value={investment} onChange={setInvestment} formatValue={format} prefix="₹"
              ticks={[{ value: 500000, label: '5L' }, { value: 5000000, label: '50L' }, { value: 10000000, label: '1Cr' }]}
              presets={[{ label: '₹5L', value: 500000 }, { label: '₹10L', value: 1000000 }, { label: '₹50L', value: 5000000 }, { label: '₹1Cr', value: 10000000 }]}
            />
            <Slider label="Return (%)" min={1} max={30} step={0.25} value={returnRate} onChange={setReturnRate} formatValue={v => String(v)} suffix="%"
              ticks={[{ value: 8, label: '8%' }, { value: 12, label: '12%' }, { value: 16, label: '16%' }]}
              presets={[{ label: '8%', value: 8 }, { label: '10%', value: 10 }, { label: '12%', value: 12 }, { label: '14%', value: 14 }]}
            />
            {mode === 'forward' ? (
              <Slider label="Withdrawal (₹)" min={1000} max={500000} step={1000} value={withdrawal} onChange={setWithdrawal} formatValue={format} prefix="₹"
                ticks={[{ value: 10000, label: '10K' }, { value: 50000, label: '50K' }, { value: 100000, label: '1L' }]}
                presets={[{ label: '₹5K', value: 5000 }, { label: '₹10K', value: 10000 }, { label: '₹25K', value: 25000 }, { label: '₹50K', value: 50000 }, { label: '₹1L', value: 100000 }]}
              />
            ) : (
              <Slider label="Duration (yrs)" min={1} max={50} step={1} value={targetDuration} onChange={setTargetDuration} formatValue={v => String(v)} suffix=" yrs"
                ticks={[{ value: 10, label: '10' }, { value: 20, label: '20' }, { value: 30, label: '30' }]}
                presets={[{ label: '10 yrs', value: 10 }, { label: '20 yrs', value: 20 }, { label: '30 yrs', value: 30 }, { label: '40 yrs', value: 40 }]}
              />
            )}
          </div>
        </div>

        {compareEnabled && (
          <div className="scenario-b">
            <div className="scenario-label scenario-b-label">Scenario B</div>
            <div className="inputs">
              <Slider label="Investment (₹)" min={5000} max={50000000} step={50000} value={invB} onChange={setInvB} formatValue={format} prefix="₹"
                ticks={[{ value: 500000, label: '5L' }, { value: 5000000, label: '50L' }, { value: 10000000, label: '1Cr' }]}
                presets={[{ label: '₹5L', value: 500000 }, { label: '₹10L', value: 1000000 }, { label: '₹50L', value: 5000000 }, { label: '₹1Cr', value: 10000000 }]}
              />
              <Slider label="Return (%)" min={1} max={30} step={0.25} value={retB} onChange={setRetB} formatValue={v => String(v)} suffix="%"
                ticks={[{ value: 8, label: '8%' }, { value: 12, label: '12%' }, { value: 16, label: '16%' }]}
                presets={[{ label: '8%', value: 8 }, { label: '10%', value: 10 }, { label: '12%', value: 12 }, { label: '14%', value: 14 }]}
              />
              {mode === 'forward' ? (
                <Slider label="Withdrawal (₹)" min={1000} max={500000} step={1000} value={wdB} onChange={setWdB} formatValue={format} prefix="₹"
                  ticks={[{ value: 10000, label: '10K' }, { value: 50000, label: '50K' }, { value: 100000, label: '1L' }]}
                  presets={[{ label: '₹5K', value: 5000 }, { label: '₹10K', value: 10000 }, { label: '₹25K', value: 25000 }, { label: '₹50K', value: 50000 }, { label: '₹1L', value: 100000 }]}
                />
              ) : (
                <Slider label="Duration (yrs)" min={1} max={50} step={1} value={durB} onChange={setDurB} formatValue={v => String(v)} suffix=" yrs"
                  ticks={[{ value: 10, label: '10' }, { value: 20, label: '20' }, { value: 30, label: '30' }]}
                  presets={[{ label: '10 yrs', value: 10 }, { label: '20 yrs', value: 20 }, { label: '30 yrs', value: 30 }, { label: '40 yrs', value: 40 }]}
                />
              )}
            </div>
          </div>
        )}
      </div>

      <div className="inflation-section">
        <div className="inflation-header">
          <label className="inflation-toggle-label">Adjust for inflation{compareEnabled ? ' (applies to both)' : ''}</label>
          <button className={`toggle-btn${inflationEnabled ? ' active' : ''}`} onClick={() => setInflationEnabled(!inflationEnabled)} role="switch" aria-checked={inflationEnabled} type="button">
            {inflationEnabled ? 'ON' : 'OFF'}
          </button>
        </div>
        {inflationEnabled && (
          <div className="inflation-slider">
            <Slider label="Annual Inflation Rate (%)" min={0} max={15} step={0.5} value={inflationRate} onChange={setInflationRate} formatValue={v => String(v)} suffix="%"
              ticks={[{ value: 2, label: '2%' }, { value: 4, label: '4%' }, { value: 6, label: '6%' }, { value: 8, label: '8%' }, { value: 10, label: '10%' }]}
              presets={[{ label: '2%', value: 2 }, { label: '4%', value: 4 }, { label: '6%', value: 6 }, { label: '8%', value: 8 }, { label: '10%', value: 10 }]}
            />
          </div>
        )}
      </div>

      {compareEnabled && rB ? (
        <div className="results results-compare">
          <div className="results-col">
            <div className="results-col-label">Scenario A</div>
            <div className="result-card highlight">{mode === 'target' ? <><TooltipLabel label="Sustainable Withdrawal" tip="The maximum amount you can withdraw each month." /><span className="value">₹{format(result.withdrawal)}</span></> : <><TooltipLabel label="Corpus Lifespan" tip="How long your investment will last." /><span className="value">{result.perpetual ? '∞ Perpetual' : `${displayYears} yr${displayYears !== 1 ? 's' : ''} ${displayMonths} mo`}</span></>}</div>
            <div className="result-card"><TooltipLabel label="Total Withdrawn" tip="Sum of all withdrawals made over the lifespan." /><span className="value">{result.perpetual ? `₹${format(result.totalWithdrawn)}+` : `₹${format(result.totalWithdrawn)}`}</span></div>
            <div className="result-card"><TooltipLabel label="Final Balance" tip="Amount remaining after all withdrawals." /><span className="value">{result.perpetual ? `₹${format(result.finalBalance)}+` : `₹${format(result.finalBalance)}`}</span></div>
            <div className="result-card"><TooltipLabel label="Monthly Return" tip="The interest your corpus generates each month." /><span className="value">₹{format(result.monthlyReturn)}</span></div>
          </div>
          <div className="results-col">
            <div className="results-col-label results-col-label-b">Scenario B</div>
            <div className="result-card highlight">{mode === 'target' ? <><TooltipLabel label="Sustainable Withdrawal" tip="The maximum amount you can withdraw each month." /><span className="value">₹{format(rB.withdrawal)}</span></> : <><TooltipLabel label="Corpus Lifespan" tip="How long the corpus will last." /><span className="value">{rB.perpetual ? '∞ Perpetual' : `${dYB} yr${dYB !== 1 ? 's' : ''} ${dMB} mo`}</span></>}</div>
            <div className="result-card"><TooltipLabel label="Total Withdrawn" tip="Sum of all withdrawals." /><span className="value">{rB.perpetual ? `₹${format(rB.totalWithdrawn)}+` : `₹${format(rB.totalWithdrawn)}`}</span></div>
            <div className="result-card"><TooltipLabel label="Final Balance" tip="Amount remaining after all withdrawals." /><span className="value">{rB.perpetual ? `₹${format(rB.finalBalance)}+` : `₹${format(rB.finalBalance)}`}</span></div>
            <div className="result-card"><TooltipLabel label="Monthly Return" tip="The interest the corpus generates each month." /><span className="value">₹{format(rB.monthlyReturn)}</span></div>
          </div>
        </div>
      ) : (
        <div className="results">
          {mode === 'target' ? (
            <div className="result-card highlight"><TooltipLabel label="Sustainable Monthly Withdrawal" tip="The maximum amount you can withdraw each month to make your corpus last exactly the target duration." /><span className="value">₹{format(result.withdrawal)}</span></div>
          ) : (
            <div className="result-card highlight"><TooltipLabel label="Corpus Lifespan" tip="How long your investment will last at the current withdrawal rate." /><span className="value">{result.perpetual ? '∞ Perpetual' : `${displayYears} yr${displayYears !== 1 ? 's' : ''} ${displayMonths} mo`}</span></div>
          )}
          <div className="result-card"><TooltipLabel label="Total Withdrawn" tip="Sum of all withdrawals made over the lifespan of your corpus." /><span className="value">{result.perpetual ? `₹${format(result.totalWithdrawn)}+` : `₹${format(result.totalWithdrawn)}`}</span></div>
          <div className="result-card"><TooltipLabel label="Final Balance" tip="Amount remaining after all withdrawals. ₹0 means the corpus was fully depleted." /><span className="value">{result.perpetual ? `₹${format(result.finalBalance)}+` : `₹${format(result.finalBalance)}`}</span></div>
          <div className="result-card"><TooltipLabel label="Monthly Return Earned" tip="The interest your corpus generates each month. If this exceeds your withdrawal, your corpus never runs out." /><span className="value">₹{format(monthlyReturnVal)}</span></div>
        </div>
      )}

      <div className={`swp-insight ${sustainable ? 'green' : monthlyReturnVal >= (mode === 'forward' ? withdrawal : result.withdrawal) * 0.9 ? 'yellow' : 'red'}`} role="status">
        {mode === 'target'
          ? `To make your corpus last ${targetDuration} years, withdraw ₹${format(result.withdrawal)}/mo.${inflationEnabled ? ` Withdrawals grow ${inflationRate}% yearly.` : ''} Corpus will exactly deplete at the end of this period.`
          : sustainable
            ? `Your monthly withdrawal of ₹${format(withdrawal)} is fully covered by returns (₹${format(monthlyReturnVal)}/mo). Your corpus never runs out.`
            : `Your withdrawal of ₹${format(withdrawal)}/mo exceeds your return of ₹${format(monthlyReturnVal)}/mo. Corpus will last ~${displayYears} yr${displayYears !== 1 ? 's' : ''}.${inflationEnabled ? ` (adjusted for ${inflationRate}% inflation)` : ''}`
        }
      </div>

      <div className="chart-container">
        <h3>{mode === 'target' ? `Corpus Projection — ${targetDuration} Year Plan` : 'Corpus Over Time'}{compareEnabled ? ' (Comparison)' : ''}</h3>
        <div className="chart-legend">
          <span className="legend-item"><span className="legend-dot" style={{ background: '#38bdf8' }}></span>A: Balance</span>
          <span className="legend-item"><span className="legend-dot" style={{ background: '#f97316' }}></span>A: Withdrawn</span>
          {compareEnabled && rB && <><span className="legend-item"><span className="legend-dot" style={{ background: '#22c55e' }}></span>B: Balance</span><span className="legend-item"><span className="legend-dot" style={{ background: '#ef4444' }}></span>B: Withdrawn</span></>}
          {inflationEnabled && result.nominalChartData && <span className="legend-item"><span className="legend-dot" style={{ background: '#38bdf8', opacity: 0.4 }}></span>Without Inflation</span>}
          <span className="legend-item"><span className="legend-dot" style={{ background: '#f59e0b', border: '2px dashed #f59e0b' }}></span>Initial Investment</span>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={result.chartData} margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="year" stroke="#94a3b8" tick={{ fontSize: 12 }} label={{ value: 'Years', position: 'insideBottomRight', offset: -5, style: { fill: '#94a3b8' } }} />
            <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} tickFormatter={v => `₹${(v / 100000).toFixed(0)}L`} />
            <Tooltip
              contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#e2e8f0' }}
              formatter={(value, name) => {
                const labels = { balance: 'A: Balance', withdrawn: 'A: Withdrawn', balanceB: 'B: Balance', withdrawnB: 'B: Withdrawn', nominalBalance: 'Without Inflation' }
                return [`₹${format(value)}`, labels[name] || name]
              }}
              labelFormatter={(year) => `Year ${year}`}
            />
            <ReferenceLine y={investment} stroke="#f59e0b" strokeDasharray="5 5" label={invLineLabel} />
            <Line type="monotone" dataKey="balance" stroke="#38bdf8" strokeWidth={2} dot={{ r: 4, fill: '#38bdf8' }} activeDot={{ r: 6 }} />
            <Line type="monotone" dataKey="withdrawn" stroke="#f97316" strokeWidth={2} dot={{ r: 4, fill: '#f97316' }} activeDot={{ r: 6 }} />
            {result.nominalChartData && (
              <Line type="monotone" dataKey="nominalBalance" stroke="#38bdf8" strokeWidth={2} strokeDasharray="5 5" dot={false} activeDot={false} data={result.nominalChartData.map(d => ({ ...d, nominalBalance: d.balance }))} />
            )}
            {compareEnabled && rB && (
              <>
                <Line type="monotone" dataKey="balanceB" stroke="#22c55e" strokeWidth={2} dot={{ r: 4, fill: '#22c55e' }} activeDot={{ r: 6 }} data={rB.chartData.map(d => ({ ...d, balanceB: d.balance, withdrawnB: d.withdrawn }))} />
                <Line type="monotone" dataKey="withdrawnB" stroke="#ef4444" strokeWidth={2} dot={{ r: 4, fill: '#ef4444' }} activeDot={{ r: 6 }} data={rB.chartData.map(d => ({ ...d, balanceB: d.balance, withdrawnB: d.withdrawn }))} />
              </>
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="table-toggle">
        <button className="table-toggle-btn" onClick={() => setShowSwpTable(!showSwpTable)} type="button">
          {showSwpTable ? 'Hide' : 'Show'} Year-wise Breakdown
        </button>
      </div>

      {showSwpTable && result.chartData.length > 1 && (
        <div className="amortization-table-wrap">
          <table className="amortization-table">
            <thead>
              <tr>
                <th>Year</th>
                <th>Opening (₹)</th>
                <th>Withdrawn (₹)</th>
                <th>Interest (₹)</th>
                <th>Closing (₹)</th>
              </tr>
            </thead>
            <tbody>
              {result.chartData.slice(1).map((d, i) => {
                const prev = result.chartData[i]
                const opening = prev.balance
                const yearW = d.withdrawn - prev.withdrawn
                const interest = d.balance - opening + yearW
                return (
                  <tr key={d.year}>
                    <td>{Math.floor(d.year)}</td>
                    <td>{format(opening)}</td>
                    <td>{format(yearW)}</td>
                    <td>{format(Math.round(interest))}</td>
                    <td>{format(Math.round(d.balance))}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
