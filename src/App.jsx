import { useState } from 'react'
import RentalYield from './components/RentalYield'
import EmiCalculator from './components/EmiCalculator'
import Affordability from './components/Affordability'
import SwpCalculator from './components/SwpCalculator'
import './App.css'

const tabs = [
  { id: 'rental', label: 'Rental Yield', component: RentalYield },
  { id: 'emi', label: 'EMI Calculator', component: EmiCalculator },
  { id: 'afford', label: 'Affordability', component: Affordability },
  { id: 'swp', label: 'SWP Calculator', component: SwpCalculator },
]

function App() {
  const [activeTab, setActiveTab] = useState('rental')

  const ActiveComponent = tabs.find(t => t.id === activeTab).component

  return (
    <div className="app">
      <header className="header">
        <h1>Seaborn</h1>
        <p className="tagline">Smart Financial Calculators</p>
      </header>
      <nav className="tabs" role="tablist" aria-label="Calculator tabs">
        {tabs.map(tab => (
          <button key={tab.id} role="tab" aria-selected={activeTab === tab.id} className={`tab ${activeTab === tab.id ? 'active' : ''}`} onClick={() => setActiveTab(tab.id)}>
            {tab.label}
          </button>
        ))}
      </nav>
      <main className="main">
        <ActiveComponent />
      </main>
      <footer className="footer">
        <p>Seaborn <span className="footer-rev">v1.0.0</span></p>
        <p className="footer-copy">Copyrights &copy; 2026 Veera Kumar, All rights reserved. | Made with &hearts; and &#9749; by Veera Kumar</p>
      </footer>
    </div>
  )
}

export default App
