import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { procedures } from '../data/procedures'

export default function StudentDashboard() {
  const navigate = useNavigate()
  const [student, setStudent] = useState(null)
  const [preTestDone, setPreTestDone] = useState(false)
  const [postTestDone, setPostTestDone] = useState(false)
  const [completedProcs, setCompletedProcs] = useState([])
  const [loading, setLoading] = useState(true)
  const [preTestDate, setPreTestDate] = useState(null)

  useEffect(() => {
    const stored = localStorage.getItem('nurssim_student')
    if (!stored) { navigate('/register'); return }
    const s = JSON.parse(stored)
    setStudent(s)
    loadProgress(s.id)
  }, [])

  const loadProgress = async (studentId) => {
    try {
      const [preRes, postRes, simRes] = await Promise.all([
        supabase.from('pre_test_responses').select('*').eq('student_id', studentId).maybeSingle(),
        supabase.from('post_test_responses').select('*').eq('student_id', studentId).maybeSingle(),
        supabase.from('simulation_attempts').select('*').eq('student_id', studentId).eq('completed', true)
      ])
      if (preRes.data) { setPreTestDone(true); setPreTestDate(preRes.data.created_at) }
      if (postRes.data) setPostTestDone(true)
      if (simRes.data) setCompletedProcs(simRes.data.map(s => s.procedure_id))
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const isPostTestUnlocked = () => {
    if (!preTestDate) return false
    const preDate = new Date(preTestDate)
    const now = new Date()
    const diffWeeks = (now - preDate) / (1000 * 60 * 60 * 24 * 7)
    return diffWeeks >= 6
  }

  const difficultyColor = { 'Foundational': 'var(--secondary)', 'Intermediate': 'var(--warning)', 'Advanced': 'var(--danger)' }

  const logout = () => { localStorage.removeItem('nurssim_student'); navigate('/') }

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="spinner" style={{ width: 36, height: 36 }} />
    </div>
  )

  const completedCount = completedProcs.length
  const totalProcs = procedures.length
  const overallProgress = Math.round((completedCount / totalProcs) * 100)

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Top nav */}
      <nav style={{ background: 'var(--primary)', padding: '0 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 22 }}>⚕️</span>
          <span style={{ fontFamily: 'var(--font-heading)', color: 'white', fontWeight: 700, fontSize: 16 }}>NursSim Ghana</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ color: 'white', fontWeight: 600, fontSize: 14 }}>{student?.full_name}</div>
            <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12 }}>{student?.university} · {student?.year_group}</div>
          </div>
          <button onClick={logout} style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: 'white', padding: '7px 14px', borderRadius: 8, cursor: 'pointer', fontSize: 13 }}>Logout</button>
        </div>
      </nav>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }}>
        {/* Welcome + progress */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 24, marginBottom: 28, alignItems: 'start' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 26, fontWeight: 700, marginBottom: 4 }}>
              Welcome back, {student?.full_name?.split(' ')[0]} 👋
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
              {student?.group_type === 'DSBL' ? 'Digital Simulation Group' : 'Traditional Training Group'} · {student?.student_id}
            </p>
          </div>
          <div style={{ background: 'var(--surface)', borderRadius: 12, padding: '16px 20px', border: '1px solid var(--border-light)', textAlign: 'center', minWidth: 140 }}>
            <div style={{ fontFamily: 'var(--font-heading)', fontSize: 32, fontWeight: 800, color: 'var(--primary)' }}>{overallProgress}%</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Overall Progress</div>
            <div style={{ marginTop: 8, height: 6, background: 'var(--border-light)', borderRadius: 3, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${overallProgress}%`, background: 'var(--primary)', borderRadius: 3, transition: 'width 0.5s' }} />
            </div>
          </div>
        </div>

        {/* Step progress */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 32 }}>
          {[
            { step: 1, label: 'Pre-Test', icon: '📋', done: preTestDone, action: () => navigate('/pretest'), btnLabel: preTestDone ? 'Completed ✓' : 'Start Pre-Test', locked: false, color: 'var(--primary)' },
            { step: 2, label: 'Simulations', icon: '💻', done: completedCount === totalProcs, action: null, btnLabel: `${completedCount}/${totalProcs} done`, locked: !preTestDone, color: 'var(--secondary)' },
            { step: 3, label: 'Post-Test', icon: '📊', done: postTestDone, action: () => navigate('/posttest'), btnLabel: postTestDone ? 'Completed ✓' : isPostTestUnlocked() ? 'Start Post-Test' : 'Unlocks after 6 weeks', locked: !isPostTestUnlocked() || !preTestDone, color: 'var(--accent)' },
          ].map(item => (
            <div key={item.step} style={{ background: 'var(--surface)', borderRadius: 14, padding: '20px', border: `2px solid ${item.done ? item.color : 'var(--border-light)'}`, position: 'relative', overflow: 'hidden' }}>
              {item.done && <div style={{ position: 'absolute', top: 0, right: 0, background: item.color, color: 'white', fontSize: 11, padding: '3px 10px', borderRadius: '0 14px 0 8px', fontWeight: 700 }}>DONE</div>}
              <div style={{ fontSize: 28, marginBottom: 10 }}>{item.icon}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <span style={{ background: 'var(--border-light)', color: 'var(--text-muted)', width: 20, height: 20, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700 }}>{item.step}</span>
                <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 16 }}>{item.label}</span>
              </div>
              {!item.action ? (
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{item.btnLabel}</div>
              ) : (
                <button onClick={item.action} disabled={item.locked || item.done}
                  style={{ marginTop: 12, background: item.done ? 'var(--accent-pale)' : item.locked ? 'var(--border-light)' : item.color, color: item.done ? 'var(--accent)' : item.locked ? 'var(--text-muted)' : 'white', border: 'none', padding: '8px 16px', borderRadius: 8, cursor: item.locked || item.done ? 'default' : 'pointer', fontSize: 13, fontWeight: 600, width: '100%' }}>
                  {item.btnLabel}
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Procedures */}
        <div style={{ marginBottom: 16 }}>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 18, fontWeight: 700 }}>
            Clinical Procedures {!preTestDone && <span style={{ fontSize: 13, color: 'var(--warning)', fontWeight: 500 }}>— Complete pre-test first to unlock</span>}
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {procedures.map((proc, idx) => {
            const done = completedProcs.includes(proc.id)
            const locked = !preTestDone
            return (
              <div key={proc.id} className="animate-fade" style={{ animationDelay: `${idx * 0.05}s`, background: 'var(--surface)', borderRadius: 14, border: `1px solid ${done ? 'var(--secondary)' : 'var(--border-light)'}`, overflow: 'hidden', opacity: locked ? 0.6 : 1 }}>
                <div style={{ padding: '20px 20px 0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <span style={{ fontSize: 32 }}>{proc.icon}</span>
                    <div style={{ display: 'flex', gap: 6, flexDirection: 'column', alignItems: 'flex-end' }}>
                      <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 20, background: `${difficultyColor[proc.difficulty]}20`, color: difficultyColor[proc.difficulty] }}>{proc.difficulty}</span>
                      {done && <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 20, background: 'var(--secondary-pale)', color: 'var(--secondary)' }}>✓ Complete</span>}
                    </div>
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 16, fontWeight: 700, marginBottom: 6 }}>{proc.title}</h3>
                  <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: 12 }}>{proc.description}</p>
                  <div style={{ display: 'flex', gap: 16, fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 }}>
                    <span>⏱ {proc.duration}</span>
                    <span>🎯 {proc.steps.length} decision points</span>
                    <span>⭐ {proc.maxScore} pts</span>
                  </div>
                </div>
                <div style={{ padding: '0 20px 20px' }}>
                  <button
                    onClick={() => !locked && navigate(`/simulation/${proc.id}`)}
                    disabled={locked}
                    style={{ width: '100%', padding: '10px', background: done ? 'var(--secondary-pale)' : locked ? 'var(--border-light)' : 'var(--primary)', color: done ? 'var(--secondary)' : locked ? 'var(--text-muted)' : 'white', border: 'none', borderRadius: 8, cursor: locked ? 'default' : 'pointer', fontWeight: 600, fontSize: 14, transition: 'all 0.2s' }}>
                    {locked ? '🔒 Complete Pre-Test First' : done ? '↻ Redo Simulation' : 'Start Simulation →'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
