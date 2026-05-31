import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { allSections, likertScale } from '../data/questionnaire'

export default function TestPage({ isPost = false }) {
  const navigate = useNavigate()
  const [student, setStudent] = useState(null)
  const [responses, setResponses] = useState({})
  const [currentSection, setCurrentSection] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const stored = localStorage.getItem('nurssim_student')
    if (!stored) { navigate('/register'); return }
    setStudent(JSON.parse(stored))
  }, [])

  const section = allSections[currentSection]
  const totalItems = allSections.reduce((acc, s) => acc + s.items.length, 0)
  const answeredItems = Object.keys(responses).length
  const sectionAnswered = section?.items.every(item => responses[item.id])

  const handleResponse = (itemId, value) => {
    setResponses(prev => ({ ...prev, [itemId]: value }))
  }

  const calcSectionScore = (sectionId) => {
    const sec = allSections.find(s => s.id === sectionId)
    if (!sec) return 0
    return sec.items.reduce((acc, item) => acc + (responses[item.id] || 0), 0)
  }

  const handleSubmit = async () => {
    if (answeredItems < totalItems) { setError('Please answer all questions before submitting.'); return }
    setSubmitting(true)
    setError('')
    try {
      const ctScores = {}; const confScores = {}; const compScores = {}
      allSections[0].items.forEach(i => { ctScores[i.id] = responses[i.id] })
      allSections[1].items.forEach(i => { confScores[i.id] = responses[i.id] })
      allSections[2].items.forEach(i => { compScores[i.id] = responses[i.id] })

      const payload = {
        student_id: student.id,
        critical_thinking_scores: ctScores,
        confidence_scores: confScores,
        competence_scores: compScores,
        total_ct_score: calcSectionScore('critical_thinking'),
        total_conf_score: calcSectionScore('confidence'),
        total_comp_score: calcSectionScore('competence'),
      }

      const table = isPost ? 'post_test_responses' : 'pre_test_responses'
      const { error: err } = await supabase.from(table).insert([payload])
      if (err) { setError(err.message); return }
      setSubmitted(true)
    } catch (e) {
      setError('Submission failed. Check your connection.')
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: 'var(--surface)', borderRadius: 20, padding: 48, maxWidth: 480, textAlign: 'center', boxShadow: 'var(--shadow-md)' }}>
        <div style={{ fontSize: 56, marginBottom: 16 }}>🎉</div>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 24, fontWeight: 700, marginBottom: 12 }}>
          {isPost ? 'Post-Test Complete!' : 'Pre-Test Complete!'}
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 14, lineHeight: 1.7, marginBottom: 8 }}>
          <strong>Total Score:</strong> {answeredItems > 0 && (calcSectionScore('critical_thinking') + calcSectionScore('confidence') + calcSectionScore('competence'))} / {totalItems * 5}
        </p>
        <div style={{ background: 'var(--bg)', borderRadius: 12, padding: 16, marginBottom: 24 }}>
          {allSections.map(s => (
            <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14 }}>
              <span style={{ color: 'var(--text-muted)' }}>{s.title.replace('Section A: ', '').replace('Section B: ', '').replace('Section C: ', '')}</span>
              <strong style={{ color: s.color }}>{calcSectionScore(s.id)} / {s.items.length * 5}</strong>
            </div>
          ))}
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 28 }}>
          {isPost ? 'Thank you for completing the study!' : 'You can now access the simulation modules.'}
        </p>
        <button onClick={() => navigate('/dashboard')} style={{ background: 'var(--primary)', color: 'white', border: 'none', padding: '12px 28px', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 15 }}>
          Back to Dashboard
        </button>
      </div>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Header */}
      <div style={{ background: 'var(--primary)', padding: '0 32px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={() => navigate('/dashboard')} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', padding: '7px 14px', borderRadius: 8, cursor: 'pointer', fontSize: 13 }}>← Dashboard</button>
          <span style={{ fontFamily: 'var(--font-heading)', color: 'white', fontWeight: 700, fontSize: 16 }}>
            {isPost ? 'Post-Intervention Assessment' : 'Pre-Intervention Assessment'}
          </span>
        </div>
        <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13 }}>{answeredItems} / {totalItems} answered</div>
      </div>

      {/* Progress bar */}
      <div style={{ height: 4, background: 'var(--border-light)' }}>
        <div style={{ height: '100%', width: `${(answeredItems / totalItems) * 100}%`, background: 'var(--secondary)', transition: 'width 0.3s' }} />
      </div>

      <div style={{ maxWidth: 760, margin: '0 auto', padding: '32px 24px' }}>
        {/* Section tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
          {allSections.map((s, i) => {
            const done = s.items.every(item => responses[item.id])
            return (
              <button key={s.id} onClick={() => setCurrentSection(i)}
                style={{ padding: '8px 16px', border: 'none', borderRadius: 20, cursor: 'pointer', fontSize: 13, fontWeight: 600, transition: 'all 0.2s',
                  background: currentSection === i ? s.color : done ? `${s.color}20` : 'var(--surface)',
                  color: currentSection === i ? 'white' : done ? s.color : 'var(--text-muted)',
                  border: `1.5px solid ${currentSection === i ? s.color : done ? s.color : 'var(--border)'}` }}>
                {done ? '✓ ' : ''}{s.title}
              </button>
            )
          })}
        </div>

        {/* Section header */}
        <div style={{ background: 'var(--surface)', borderRadius: 14, padding: '20px 24px', marginBottom: 20, borderLeft: `4px solid ${section.color}` }}>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 18, fontWeight: 700, marginBottom: 6, color: section.color }}>{section.title}</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>{section.description}</p>
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            {likertScale.map(s => (
              <div key={s.value} style={{ flex: 1, textAlign: 'center', fontSize: 11, color: 'var(--text-muted)', background: 'var(--bg)', padding: '4px 2px', borderRadius: 6 }}>
                <div style={{ fontWeight: 700, color: section.color }}>{s.value}</div>
                <div>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Questions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {section.items.map((item, idx) => {
            const answered = responses[item.id]
            return (
              <div key={item.id} className="animate-fade" style={{ background: 'var(--surface)', borderRadius: 12, padding: '16px 20px', border: `1.5px solid ${answered ? section.color + '40' : 'var(--border-light)'}`, transition: 'all 0.2s' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
                  <div style={{ flex: 1 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Question {idx + 1}</span>
                    <p style={{ fontSize: 14, lineHeight: 1.6 }}>{item.text}</p>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                    {likertScale.map(scale => (
                      <button key={scale.value} onClick={() => handleResponse(item.id, scale.value)}
                        style={{ width: 38, height: 38, border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 700, fontSize: 14, transition: 'all 0.15s',
                          background: answered === scale.value ? section.color : 'var(--bg)',
                          color: answered === scale.value ? 'white' : 'var(--text-muted)',
                          transform: answered === scale.value ? 'scale(1.1)' : 'scale(1)',
                          boxShadow: answered === scale.value ? '0 2px 8px rgba(0,0,0,0.15)' : 'none'
                        }}>
                        {scale.value}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Navigation */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 28 }}>
          <button onClick={() => setCurrentSection(prev => Math.max(0, prev - 1))} disabled={currentSection === 0}
            style={{ background: 'var(--surface)', color: 'var(--primary)', border: '1.5px solid var(--border)', padding: '11px 22px', borderRadius: 8, cursor: currentSection === 0 ? 'default' : 'pointer', fontWeight: 600, fontSize: 14, opacity: currentSection === 0 ? 0.4 : 1 }}>
            ← Previous
          </button>

          {currentSection < allSections.length - 1 ? (
            <button onClick={() => setCurrentSection(prev => prev + 1)} disabled={!sectionAnswered}
              style={{ background: sectionAnswered ? section.color : 'var(--border)', color: sectionAnswered ? 'white' : 'var(--text-muted)', border: 'none', padding: '11px 22px', borderRadius: 8, cursor: sectionAnswered ? 'pointer' : 'default', fontWeight: 600, fontSize: 14 }}>
              Next Section →
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={answeredItems < totalItems || submitting}
              style={{ background: answeredItems === totalItems ? 'var(--accent)' : 'var(--border)', color: answeredItems === totalItems ? 'white' : 'var(--text-muted)', border: 'none', padding: '11px 22px', borderRadius: 8, cursor: answeredItems === totalItems ? 'pointer' : 'default', fontWeight: 600, fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
              {submitting ? <><div className="spinner" style={{ width: 16, height: 16, borderTopColor: 'white' }} /> Submitting...</> : '✓ Submit Assessment'}
            </button>
          )}
        </div>

        {error && <div style={{ marginTop: 16, background: 'var(--danger-pale)', color: 'var(--danger)', padding: '10px 14px', borderRadius: 8, fontSize: 13 }}>{error}</div>}
      </div>
    </div>
  )
}
