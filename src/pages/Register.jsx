import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    full_name: '', student_id: '', university: '', year_group: '',
    gender: '', age: '', group_type: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [step, setStep] = useState(1) // 1=register, 2=returning

  const handleRegister = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const { data, error: err } = await supabase
        .from('students')
        .insert([{ ...form, age: parseInt(form.age) }])
        .select()
        .single()
      if (err) {
        if (err.code === '23505') setError('This Student ID is already registered. Use the "Returning Student" option below.')
        else setError(err.message)
        return
      }
      localStorage.setItem('nurssim_student', JSON.stringify(data))
      navigate('/dashboard')
    } catch (e) {
      setError('Connection error. Check your Supabase configuration.')
    } finally {
      setLoading(false)
    }
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const { data, error: err } = await supabase
        .from('students')
        .select('*')
        .eq('student_id', form.student_id)
        .single()
      if (err || !data) { setError('Student ID not found. Please register first.'); return }
      localStorage.setItem('nurssim_student', JSON.stringify(data))
      navigate('/dashboard')
    } catch (e) {
      setError('Connection error.')
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = { width: '100%', padding: '11px 14px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 14, background: 'var(--surface)', color: 'var(--text)', outline: 'none', transition: 'all 0.2s' }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex' }}>
      {/* Left panel */}
      <div style={{ width: 380, background: 'linear-gradient(160deg, #1B4F72, #17A589)', padding: '48px 40px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          <button onClick={() => navigate('/')} style={{ background: 'rgba(255,255,255,0.15)', border: 'none', color: 'white', padding: '8px 14px', borderRadius: 8, cursor: 'pointer', fontSize: 13, marginBottom: 48 }}>← Back</button>
          <div style={{ fontSize: 40, marginBottom: 16 }}>⚕️</div>
          <h2 style={{ fontFamily: 'var(--font-heading)', color: 'white', fontSize: 26, fontWeight: 700, marginBottom: 12 }}>NursSim Ghana</h2>
          <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: 14, lineHeight: 1.7 }}>
            Digital Clinical Simulation Platform for undergraduate nursing students at University of Ghana and Central University.
          </p>
        </div>
        <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: 12, padding: 20 }}>
          <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, lineHeight: 1.7 }}>
            "Simulation allows nurses to practice, fail safely, and learn — before they ever touch a real patient."
          </p>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, marginTop: 10 }}>— Jeffries Simulation Framework</p>
        </div>
      </div>

      {/* Right panel */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
        <div style={{ width: '100%', maxWidth: 520 }}>
          {/* Tab toggle */}
          <div style={{ display: 'flex', background: 'var(--border-light)', borderRadius: 10, padding: 4, marginBottom: 32 }}>
            {['New Student', 'Returning Student'].map((tab, i) => (
              <button key={tab} onClick={() => setStep(i + 1)}
                style={{ flex: 1, padding: '9px 16px', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: 'pointer', transition: 'all 0.2s',
                  background: step === i + 1 ? 'white' : 'transparent',
                  color: step === i + 1 ? 'var(--primary)' : 'var(--text-muted)',
                  boxShadow: step === i + 1 ? 'var(--shadow-sm)' : 'none'
                }}>
                {tab}
              </button>
            ))}
          </div>

          {step === 1 ? (
            <>
              <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 26, fontWeight: 700, marginBottom: 6 }}>Create your account</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 28 }}>Fill in your details to get started</p>
              <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label className="form-label">Full Name</label>
                    <input className="form-input" required placeholder="Your full name" value={form.full_name} onChange={e => setForm({...form, full_name: e.target.value})} />
                  </div>
                  <div>
                    <label className="form-label">Student ID</label>
                    <input className="form-input" required placeholder="e.g. UG/2024/001" value={form.student_id} onChange={e => setForm({...form, student_id: e.target.value})} />
                  </div>
                </div>
                <div>
                  <label className="form-label">University</label>
                  <select className="form-input" required value={form.university} onChange={e => setForm({...form, university: e.target.value})}>
                    <option value="">Select your university</option>
                    <option>University of Ghana</option>
                    <option>Central University</option>
                  </select>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label className="form-label">Year Group</label>
                    <select className="form-input" required value={form.year_group} onChange={e => setForm({...form, year_group: e.target.value})}>
                      <option value="">Select year</option>
                      <option>3rd Year</option>
                      <option>4th Year</option>
                    </select>
                  </div>
                  <div>
                    <label className="form-label">Training Group</label>
                    <select className="form-input" required value={form.group_type} onChange={e => setForm({...form, group_type: e.target.value})}>
                      <option value="">Select group</option>
                      <option value="DSBL">DSBL (Simulation)</option>
                      <option value="Traditional">Traditional</option>
                    </select>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label className="form-label">Gender</label>
                    <select className="form-input" value={form.gender} onChange={e => setForm({...form, gender: e.target.value})}>
                      <option value="">Select gender</option>
                      <option>Male</option>
                      <option>Female</option>
                      <option>Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="form-label">Age</label>
                    <input className="form-input" type="number" min="18" max="50" placeholder="Your age" value={form.age} onChange={e => setForm({...form, age: e.target.value})} />
                  </div>
                </div>
                {error && <div style={{ background: 'var(--danger-pale)', border: '1px solid #F5B7B1', color: 'var(--danger)', padding: '10px 14px', borderRadius: 8, fontSize: 13 }}>{error}</div>}
                <button type="submit" disabled={loading}
                  style={{ background: 'var(--primary)', color: 'white', border: 'none', padding: '13px', borderRadius: 8, fontWeight: 600, fontSize: 15, cursor: 'pointer', marginTop: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  {loading ? <><div className="spinner" style={{ width: 18, height: 18, borderTopColor: 'white' }} /> Registering...</> : 'Create Account & Start'}
                </button>
              </form>
            </>
          ) : (
            <>
              <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 26, fontWeight: 700, marginBottom: 6 }}>Welcome back</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 28 }}>Enter your Student ID to continue</p>
              <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label className="form-label">Student ID</label>
                  <input className="form-input" required placeholder="e.g. UG/2024/001" value={form.student_id} onChange={e => setForm({...form, student_id: e.target.value})} />
                </div>
                {error && <div style={{ background: 'var(--danger-pale)', border: '1px solid #F5B7B1', color: 'var(--danger)', padding: '10px 14px', borderRadius: 8, fontSize: 13 }}>{error}</div>}
                <button type="submit" disabled={loading}
                  style={{ background: 'var(--primary)', color: 'white', border: 'none', padding: '13px', borderRadius: 8, fontWeight: 600, fontSize: 15, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  {loading ? <><div className="spinner" style={{ width: 18, height: 18, borderTopColor: 'white' }} /> Loading...</> : 'Continue Learning →'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
