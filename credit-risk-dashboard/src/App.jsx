import { useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import './App.css'

const initialFormData = {
  duration_months: 24,
  credit_amount: 3500,
  installment_rate_pct: 3,
  present_residence_since: 4,
  age: 35,
  existing_credits_count: 1,
  people_liable: 1,
  checking_account_status: "0-200 DM",
  credit_history: "existing credits paid duly till now",
  purpose: "car (new)",
  savings_account: "< 100 DM",
  employment_since: "1-4 years",
  personal_status_sex: "male: single",
  other_debtors_guarantors: "none",
  property: "real estate",
  other_installment_plans: "none",
  housing: "own",
  job: "skilled employee/official",
  telephone: "yes, registered under customer's name",
  foreign_worker: "yes"
}

function App() {
  const [formData, setFormData] = useState(initialFormData)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value })
  }

  const handleSubmit = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch('http://127.0.0.1:8000/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          duration_months: Number(formData.duration_months),
          credit_amount: Number(formData.credit_amount),
          installment_rate_pct: Number(formData.installment_rate_pct),
          present_residence_since: Number(formData.present_residence_since),
          age: Number(formData.age),
          existing_credits_count: Number(formData.existing_credits_count),
          people_liable: Number(formData.people_liable),
        })
      })
      if (!response.ok) {
        const errText = await response.text()
        throw new Error(errText)
      }
      const data = await response.json()
      setResult(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const isDefault = result?.default_prediction === 1

  return (
    <div className="page">
      <div className="header">
        <h1>Credit Risk Assessment</h1>
        <p>Enter applicant details to estimate the probability of default</p>
      </div>

      <div className="card">
        <p className="section-title">Loan Details</p>
        <div className="grid">
          <Field label="Duration (months)">
            <input type="number" value={formData.duration_months}
              onChange={(e) => handleChange('duration_months', e.target.value)} />
          </Field>
          <Field label="Credit Amount">
            <input type="number" value={formData.credit_amount}
              onChange={(e) => handleChange('credit_amount', e.target.value)} />
          </Field>
          <Field label="Installment Rate (1-4)">
            <input type="number" min="1" max="4" value={formData.installment_rate_pct}
              onChange={(e) => handleChange('installment_rate_pct', e.target.value)} />
          </Field>
          <Field label="Purpose">
            <select value={formData.purpose} onChange={(e) => handleChange('purpose', e.target.value)}>
              <option>car (new)</option>
              <option>car (used)</option>
              <option>furniture/equipment</option>
              <option>radio/TV</option>
              <option>domestic appliances</option>
              <option>repairs</option>
              <option>education</option>
              <option>vacation</option>
              <option>retraining</option>
              <option>business</option>
              <option>other</option>
            </select>
          </Field>
        </div>
      </div>

      <div className="card">
        <p className="section-title">Banking History</p>
        <div className="grid">
          <Field label="Checking Account Status">
            <select value={formData.checking_account_status}
              onChange={(e) => handleChange('checking_account_status', e.target.value)}>
              <option>{"< 0 DM"}</option>
              <option>0-200 DM</option>
              <option>{">= 200 DM"}</option>
              <option>no checking account</option>
            </select>
          </Field>
          <Field label="Savings Account">
            <select value={formData.savings_account}
              onChange={(e) => handleChange('savings_account', e.target.value)}>
              <option>{"< 100 DM"}</option>
              <option>100-500 DM</option>
              <option>500-1000 DM</option>
              <option>{">= 1000 DM"}</option>
              <option>unknown/no savings account</option>
            </select>
          </Field>
          <Field label="Credit History">
            <select value={formData.credit_history}
              onChange={(e) => handleChange('credit_history', e.target.value)}>
              <option>no credits taken/all credits paid duly</option>
              <option>all credits paid duly at this bank</option>
              <option>existing credits paid duly till now</option>
              <option>delay in paying off in the past</option>
              <option>critical account/other credits existing</option>
            </select>
          </Field>
          <Field label="Existing Credits">
            <input type="number" value={formData.existing_credits_count}
              onChange={(e) => handleChange('existing_credits_count', e.target.value)} />
          </Field>
        </div>
      </div>

      <div className="card">
        <p className="section-title">Personal &amp; Employment</p>
        <div className="grid">
          <Field label="Age">
            <input type="number" value={formData.age}
              onChange={(e) => handleChange('age', e.target.value)} />
          </Field>
          <Field label="Personal Status">
            <select value={formData.personal_status_sex}
              onChange={(e) => handleChange('personal_status_sex', e.target.value)}>
              <option>male: divorced/separated</option>
              <option>female: divorced/separated/married</option>
              <option>male: single</option>
              <option>male: married/widowed</option>
              <option>female: single</option>
            </select>
          </Field>
          <Field label="Employment Since">
            <select value={formData.employment_since}
              onChange={(e) => handleChange('employment_since', e.target.value)}>
              <option>unemployed</option>
              <option>{"< 1 year"}</option>
              <option>1-4 years</option>
              <option>4-7 years</option>
              <option>{">= 7 years"}</option>
            </select>
          </Field>
          <Field label="Job">
            <select value={formData.job} onChange={(e) => handleChange('job', e.target.value)}>
              <option>unemployed/unskilled non-resident</option>
              <option>unskilled resident</option>
              <option>skilled employee/official</option>
              <option>management/self-employed/highly qualified</option>
            </select>
          </Field>
          <Field label="Dependents">
            <input type="number" value={formData.people_liable}
              onChange={(e) => handleChange('people_liable', e.target.value)} />
          </Field>
          <Field label="Foreign Worker">
            <select value={formData.foreign_worker}
              onChange={(e) => handleChange('foreign_worker', e.target.value)}>
              <option>yes</option>
              <option>no</option>
            </select>
          </Field>
        </div>
      </div>

      <div className="card">
        <p className="section-title">Assets &amp; Residence</p>
        <div className="grid">
          <Field label="Housing">
            <select value={formData.housing} onChange={(e) => handleChange('housing', e.target.value)}>
              <option>rent</option>
              <option>own</option>
              <option>for free</option>
            </select>
          </Field>
          <Field label="Property">
            <select value={formData.property} onChange={(e) => handleChange('property', e.target.value)}>
              <option>real estate</option>
              <option>building society savings/life insurance</option>
              <option>car or other</option>
              <option>unknown/no property</option>
            </select>
          </Field>
          <Field label="Years at Residence">
            <input type="number" value={formData.present_residence_since}
              onChange={(e) => handleChange('present_residence_since', e.target.value)} />
          </Field>
          <Field label="Other Debtors/Guarantors">
            <select value={formData.other_debtors_guarantors}
              onChange={(e) => handleChange('other_debtors_guarantors', e.target.value)}>
              <option>none</option>
              <option>co-applicant</option>
              <option>guarantor</option>
            </select>
          </Field>
          <Field label="Other Installment Plans">
            <select value={formData.other_installment_plans}
              onChange={(e) => handleChange('other_installment_plans', e.target.value)}>
              <option>bank</option>
              <option>stores</option>
              <option>none</option>
            </select>
          </Field>
          <Field label="Telephone">
            <select value={formData.telephone} onChange={(e) => handleChange('telephone', e.target.value)}>
              <option>none</option>
              <option>{"yes, registered under customer's name"}</option>
            </select>
          </Field>
        </div>
      </div>

      <button className="submit-btn" onClick={handleSubmit} disabled={loading}>
        {loading ? 'Assessing...' : 'Assess Risk'}
      </button>

      {error && <div className="error-box">Error: {error}</div>}

      {result && (
        <div className="card result-card">
          <div className="result-top">
            <div>
              <p className="result-label">Prediction</p>
              <p className={`result-verdict ${isDefault ? 'default' : 'repay'}`}>
                {isDefault ? 'Likely to Default' : 'Likely to Repay'}
              </p>
            </div>
            <span className={`badge ${isDefault ? 'default' : 'repay'}`}>
              {isDefault ? 'High Risk' : 'Low Risk'}
            </span>
          </div>

          <p className="result-label">Default Probability</p>
          <p className="prob-number">{(result.default_probability * 100).toFixed(1)}%</p>

          <div className="chart-wrap">
            <ResponsiveContainer width="60%" height={220}>
              <BarChart
                data={[{ name: 'Default Risk', probability: result.default_probability * 100 }]}
                margin={{ top: 10, right: 10, left: 0, bottom: 5 }}
                barSize={70}
              >
                <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis domain={[0, 100]} unit="%" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  cursor={{ fill: '#f3f4f6' }}
                  contentStyle={{ background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                />
                <Bar
                  dataKey="probability"
                  fill={isDefault ? '#dc2626' : '#16a34a'}
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          {result.top_factors && (
            <div style={{ marginTop: '20px' }}>
              <p className="result-label">Top Factors</p>
              {result.top_factors.map((factor, idx) => (
                <div key={idx} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '8px 0',
                  borderBottom: idx < result.top_factors.length - 1 ? '1px solid #f3f4f6' : 'none'
                }}>
                  <span style={{ fontSize: '13px', color: '#374151' }}>
                    {formatFeatureName(factor.feature)}
                  </span>
                  <span style={{
                    fontSize: '13px',
                    fontWeight: 600,
                    color: factor.impact > 0 ? '#dc2626' : '#16a34a'
                  }}>
                    {factor.impact > 0 ? '+' : ''}{factor.impact}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
     
    </div>
  )
}

function Field({ label, children }) {
  return (
    <div className="field">
      <label>{label}</label>
      {children}
    </div>
  )
}

function formatFeatureName(name) {
  return name
    .replace(/_/g, ' ')
    .replace(/^./, (c) => c.toUpperCase())
}

export default App