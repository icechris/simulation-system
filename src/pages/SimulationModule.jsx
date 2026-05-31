import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { procedures } from '../data/procedures'

const PHASE = { LEARN: 'learn', SIMULATE: 'simulate', REFLECT: 'reflect', COMPLETE: 'complete' }

export default function SimulationModule() {
  const { procedureId } = useParams()
  const navigate = useNavigate()
  const [student, setStudent] = useState(null)
  const [phase, setPhase] = useState(PHASE.LEARN)
  const [currentStep, setCurrentStep] = useState(0)
  const [selectedOption, setSelectedOption] = useState(null)
  const [showFeedback, setShowFeedback] = useState(false)
  const [decisions, setDecisions] = useState([])
  const [score, setScore] = useState(0)
  const [reflection, setReflection] = useState({ what_went_well: '', what_would_change: '', confidence_rating: 0, key_learning: '' })
  const [saving, setSaving] = useState(false)

  const procedure = procedures.find(p => p.id === procedureId)

  useEffect(() => {
    const stored = localStorage.getItem('nurssim_student')
    if (!stored) { navigate('/register'); return }
    setStudent(JSON.parse(stored))
    if (!procedure) navigate('/dashboard')
  }, [])

  if (!procedure) return null

  const step = procedure.steps[currentStep]
  const totalSteps = procedure.steps.length
  const progress = Math.round((currentStep / totalSteps) * 100)

  const handleSelect = (option) => {
    if (showFeedback) return
    setSelectedOption(option)
    setShowFeedback(true)
    setScore(prev => prev + option.points)
    setDecisions(prev => [...prev, { step: step.id, option_id: option.id, points: option.points, correct: option.isCorrect }])
  }

  const nextStep = () => {
    setShowFeedback(false)
    setSelectedOption(null)
    if (currentStep + 1 < totalSteps) {
      setCurrentStep(prev => prev + 1)
    } else {
      setPhase(PHASE.REFLECT)
    }
  }

  const handleReflectionChange = (key, val) => setReflection(prev => ({ ...prev, [key]: val }))

  const saveAndComplete = async () => {
    if (!reflection.confidence_rating) { alert('Please rate your confidence level.'); return }
    setSaving(true)
    try {
      await supabase.from('simulation_attempts').insert([{
        student_id: student.id, procedure_id: procedure.id, procedure_name: procedure.title,
        score, max_score: procedure.maxScore, decisions, completed: true
      }])
      await supabase.from('reflections').insert([{ student_id: student.id, procedure_id: procedure.id, ...reflection }])
      setPhase(PHASE.COMPLETE)
    } catch (e) { alert('Save failed. Please check your connection.') }
    finally { setSaving(false) }
  }

  const percentage = Math.round((score / procedure.maxScore) * 100)
  const passed = score >= procedure.passingScore

  // LEARN PHASE
  if (phase === PHASE.LEARN) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <div style={{ background: 'var(--primary)', padding: '0 32px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button onClick={() => navigate('/dashboard')} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', padding: '7px 14px', borderRadius: 8, cursor: 'pointer', fontSize: 13 }}>← Dashboard</button>
        <span style={{ fontFamily: 'var(--font-heading)', color: 'white', fontWeight: 700 }}>{procedure.icon} {procedure.title}</span>
        <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>Phase 1: Learn</div>
      </div>

      <div style={{ maxWidth: 840, margin: '0 auto', padding: '32px 24px' }}>
        <div className="animate-fade" style={{ background: 'var(--surface)', borderRadius: 16, padding: 32, marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <span style={{ fontSize: 40 }}>{procedure.icon}</span>
            <div>
              <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 24, fontWeight: 800 }}>{procedure.title}</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>{procedure.description}</p>
            </div>
          </div>

          <div style={{ background: 'var(--bg)', borderRadius: 12, padding: 20, marginBottom: 20 }}>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 15, fontWeight: 700, marginBottom: 12, color: 'var(--primary)' }}>📚 Learning Objectives</h3>
            {procedure.learningObjectives.map((obj, i) => (
              <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 8 }}>
                <span style={{ color: 'var(--secondary)', fontWeight: 700, fontSize: 14 }}>{i + 1}.</span>
                <span style={{ fontSize: 14, lineHeight: 1.6 }}>{obj}</span>
              </div>
            ))}
          </div>

          {/* Patient Card */}
          <div style={{ border: '2px solid var(--primary-pale)', borderRadius: 12, overflow: 'hidden' }}>
            <div style={{ background: 'var(--primary)', padding: '12px 20px' }}>
              <h3 style={{ color: 'white', fontFamily: 'var(--font-heading)', fontSize: 15, fontWeight: 700 }}>🏥 Patient Information</h3>
            </div>
            <div style={{ padding: 20 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                {[
                  { label: 'Patient', value: `${procedure.patient.name}, ${procedure.patient.age}y ${procedure.patient.gender}` },
                  { label: 'Ward', value: procedure.patient.ward },
                  { label: 'Diagnosis', value: procedure.patient.diagnosis },
                  { label: 'Allergies', value: procedure.patient.allergies, alert: procedure.patient.allergies !== 'None known' },
                ].map(item => (
                  <div key={item.label}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>{item.label}</div>
                    <div style={{ fontSize: 14, fontWeight: item.alert ? 700 : 400, color: item.alert ? 'var(--danger)' : 'var(--text)', marginTop: 2 }}>
                      {item.alert && '⚠️ '}{item.value}
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>Vital Signs</div>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  {Object.entries(procedure.patient.vitals).map(([k, v]) => (
                    <div key={k} style={{ background: 'var(--bg)', borderRadius: 8, padding: '8px 12px', textAlign: 'center' }}>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{k.replace(/_/g, ' ')}</div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--primary)' }}>{v}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 }}>Current Medications</div>
                {procedure.patient.medications.map((m, i) => (
                  <div key={i} style={{ fontSize: 13, padding: '4px 0', borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)' }}>• {m}</div>
                ))}
              </div>

              <div style={{ background: '#FFF9E6', borderRadius: 8, padding: '12px 16px', border: '1px solid #F9E4A0' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#B7770D', marginBottom: 4 }}>📋 NURSING NOTE</div>
                <p style={{ fontSize: 13, color: '#7D6608', lineHeight: 1.6 }}>{procedure.patient.nurseNote}</p>
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            ⏱ Estimated time: {procedure.duration} · 🎯 {totalSteps} decision points
          </div>
          <button onClick={() => setPhase(PHASE.SIMULATE)}
            style={{ background: 'var(--primary)', color: 'white', border: 'none', padding: '13px 28px', borderRadius: 10, cursor: 'pointer', fontWeight: 700, fontSize: 15 }}>
            Begin Simulation →
          </button>
        </div>
      </div>
    </div>
  )

  // SIMULATE PHASE
  if (phase === PHASE.SIMULATE) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <div style={{ background: 'var(--primary)', padding: '0 32px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontFamily: 'var(--font-heading)', color: 'white', fontWeight: 700 }}>{procedure.icon} {procedure.title}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13 }}>Step {currentStep + 1} of {totalSteps}</span>
          <span style={{ background: 'rgba(255,255,255,0.15)', color: 'white', padding: '4px 12px', borderRadius: 20, fontSize: 13, fontWeight: 600 }}>Score: {score}/{procedure.maxScore}</span>
        </div>
      </div>
      <div style={{ height: 4, background: 'var(--border-light)' }}>
        <div style={{ height: '100%', width: `${progress}%`, background: 'var(--secondary)', transition: 'width 0.4s' }} />
      </div>

      <div style={{ maxWidth: 760, margin: '0 auto', padding: '32px 24px' }}>
        <div className="animate-fade" key={currentStep}>
          {/* Step header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <div style={{ width: 36, height: 36, background: 'var(--primary)', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-heading)', fontWeight: 700 }}>{currentStep + 1}</div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Decision Point</div>
              <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 16 }}>{step.stepTitle}</div>
            </div>
          </div>

          {/* Scenario */}
          <div style={{ background: '#EFF8FF', border: '1.5px solid #BAE0FD', borderRadius: 12, padding: '16px 20px', marginBottom: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', marginBottom: 8 }}>📍 Clinical Scenario</div>
            <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--text-secondary)' }}>{step.situation}</p>
          </div>

          {/* Question */}
          <div style={{ background: 'var(--surface)', borderRadius: 12, padding: '20px', marginBottom: 16, border: '1px solid var(--border-light)' }}>
            <p style={{ fontFamily: 'var(--font-heading)', fontSize: 16, fontWeight: 700, marginBottom: 20 }}>{step.question}</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {step.options.map(option => {
                const isSelected = selectedOption?.id === option.id
                const feedbackReady = showFeedback && isSelected
                const color = feedbackReady ? (option.isCorrect ? 'var(--accent)' : option.points > 0 ? 'var(--warning)' : 'var(--danger)') : isSelected ? 'var(--primary)' : 'var(--border)'

                return (
                  <div key={option.id}>
                    <button onClick={() => handleSelect(option)} disabled={showFeedback}
                      style={{ width: '100%', textAlign: 'left', padding: '14px 16px', border: `2px solid ${color}`, borderRadius: 10, cursor: showFeedback ? 'default' : 'pointer', background: isSelected ? (option.isCorrect && showFeedback ? '#EAFAF1' : showFeedback && !option.isCorrect ? '#FDEDEC' : 'var(--primary-pale)') : 'var(--surface)', transition: 'all 0.2s', display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                      <span style={{ width: 26, height: 26, borderRadius: 8, border: `2px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13, flexShrink: 0, background: isSelected ? color : 'transparent', color: isSelected ? 'white' : color }}>
                        {option.id.toUpperCase()}
                      </span>
                      <span style={{ fontSize: 14, lineHeight: 1.6 }}>{option.text}</span>
                    </button>

                    {feedbackReady && (
                      <div className="animate-fade" style={{ background: option.isCorrect ? '#EAFAF1' : option.points > 0 ? '#FEF9E7' : '#FDEDEC', border: `1px solid ${option.isCorrect ? '#A9DFBF' : option.points > 0 ? '#F9CA6F' : '#F5B7B1'}`, borderRadius: '0 0 10px 10px', padding: '12px 16px', marginTop: -2, fontSize: 13, lineHeight: 1.7, color: 'var(--text-secondary)' }}>
                        {option.feedback}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {showFeedback && (
              <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end' }}>
                <button onClick={nextStep}
                  style={{ background: 'var(--primary)', color: 'white', border: 'none', padding: '11px 24px', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 14 }}>
                  {currentStep + 1 < totalSteps ? 'Next Decision →' : 'Complete & Reflect →'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )

  // REFLECT PHASE
  if (phase === PHASE.REFLECT) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <div style={{ background: 'var(--secondary)', padding: '0 32px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontFamily: 'var(--font-heading)', color: 'white', fontWeight: 700 }}>{procedure.icon} {procedure.title} — Reflection</span>
        <span style={{ background: 'rgba(255,255,255,0.2)', color: 'white', padding: '5px 14px', borderRadius: 20, fontSize: 13, fontWeight: 600 }}>Score: {score}/{procedure.maxScore}</span>
      </div>

      <div style={{ maxWidth: 680, margin: '0 auto', padding: '32px 24px' }}>
        <div className="animate-fade" style={{ background: 'var(--surface)', borderRadius: 16, padding: 32, marginBottom: 20 }}>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 22, fontWeight: 700, marginBottom: 6 }}>Post-Simulation Reflection</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 24 }}>Reflection is an essential part of learning. Take a few minutes to think critically about your performance.</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {[
              { key: 'what_went_well', label: '✅ What went well during this simulation?', placeholder: 'Describe what you did correctly and why...' },
              { key: 'what_would_change', label: '🔄 What would you do differently next time?', placeholder: 'Identify areas for improvement...' },
              { key: 'key_learning', label: '💡 What is your key clinical learning from this case?', placeholder: 'What will you take into real clinical practice...' },
            ].map(field => (
              <div key={field.key}>
                <label className="form-label">{field.label}</label>
                <textarea className="form-input" rows={3} placeholder={field.placeholder} value={reflection[field.key]} onChange={e => handleReflectionChange(field.key, e.target.value)} style={{ resize: 'vertical' }} />
              </div>
            ))}

            <div>
              <label className="form-label">📊 How confident do you feel about this procedure now? (1 = Not at all, 5 = Very confident)</label>
              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                {[1, 2, 3, 4, 5].map(n => (
                  <button key={n} onClick={() => handleReflectionChange('confidence_rating', n)}
                    style={{ flex: 1, padding: '14px', border: 'none', borderRadius: 10, cursor: 'pointer', fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 18, transition: 'all 0.2s',
                      background: reflection.confidence_rating === n ? 'var(--secondary)' : 'var(--bg)',
                      color: reflection.confidence_rating === n ? 'white' : 'var(--text-muted)',
                      transform: reflection.confidence_rating === n ? 'scale(1.08)' : 'scale(1)',
                      boxShadow: reflection.confidence_rating === n ? '0 4px 12px rgba(23,165,137,0.3)' : 'none'
                    }}>
                    {n}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
                <span>Not confident</span><span>Very confident</span>
              </div>
            </div>
          </div>
        </div>

        <button onClick={saveAndComplete} disabled={saving}
          style={{ width: '100%', background: 'var(--secondary)', color: 'white', border: 'none', padding: '14px', borderRadius: 10, cursor: 'pointer', fontWeight: 700, fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
          {saving ? <><div className="spinner" style={{ width: 18, height: 18, borderTopColor: 'white' }} /> Saving...</> : '✓ Save & Complete Simulation'}
        </button>
      </div>
    </div>
  )

  // COMPLETE PHASE
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="animate-fade" style={{ background: 'var(--surface)', borderRadius: 20, padding: 48, maxWidth: 480, textAlign: 'center', boxShadow: 'var(--shadow-md)' }}>
        <div style={{ fontSize: 56, marginBottom: 16 }}>{passed ? '🏆' : '📚'}</div>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 26, fontWeight: 800, marginBottom: 8 }}>
          {passed ? 'Well Done!' : 'Keep Practising'}
        </h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 24, fontSize: 15 }}>{procedure.title} Complete</p>

        <div style={{ background: passed ? 'var(--secondary-pale)' : 'var(--warning-pale)', borderRadius: 14, padding: 24, marginBottom: 24 }}>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: 48, fontWeight: 800, color: passed ? 'var(--secondary)' : 'var(--warning)' }}>{percentage}%</div>
          <div style={{ fontSize: 16, fontWeight: 600, color: passed ? 'var(--secondary)' : 'var(--warning)' }}>{score} / {procedure.maxScore} points</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>{passed ? '✓ Passed — Above passing threshold' : `Passing score: ${procedure.passingScore} pts`}</div>
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={() => { setPhase(PHASE.SIMULATE); setCurrentStep(0); setScore(0); setSelectedOption(null); setShowFeedback(false); setDecisions([]) }}
            style={{ flex: 1, background: 'var(--surface)', color: 'var(--primary)', border: '1.5px solid var(--primary)', padding: '11px', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 14 }}>
            Retry
          </button>
          <button onClick={() => navigate('/dashboard')}
            style={{ flex: 1, background: 'var(--primary)', color: 'white', border: 'none', padding: '11px', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 14 }}>
            Dashboard →
          </button>
        </div>
      </div>
    </div>
  )
}
