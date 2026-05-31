import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function AdminDashboard() {
  const navigate = useNavigate()
  const [students, setStudents] = useState([])
  const [preTests, setPreTests] = useState([])
  const [postTests, setPostTests] = useState([])
  const [simAttempts, setSimAttempts] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')
  const [filterUni, setFilterUni] = useState('All')
  const [filterGroup, setFilterGroup] = useState('All')

  useEffect(() => { loadAll() }, [])

  const loadAll = async () => {
    try {
      const [s, pre, post, sim] = await Promise.all([
        supabase.from('students').select('*').order('created_at', { ascending: false }),
        supabase.from('pre_test_responses').select('*'),
        supabase.from('post_test_responses').select('*'),
        supabase.from('simulation_attempts').select('*').eq('completed', true)
      ])
      setStudents(s.data || [])
      setPreTests(pre.data || [])
      setPostTests(post.data || [])
      setSimAttempts(sim.data || [])
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  const filtered = students.filter(s =>
    (filterUni === 'All' || s.university === filterUni) &&
    (filterGroup === 'All' || s.group_type === filterGroup)
  )

  const getPreTest = (sid) => preTests.find(p => p.student_id === sid)
  const getPostTest = (sid) => postTests.find(p => p.student_id === sid)
  const getSimScore = (sid) => {
    const attempts = simAttempts.filter(s => s.student_id === sid)
    if (!attempts.length) return null
    return Math.round(attempts.reduce((acc, a) => acc + (a.score / a.max_score) * 100, 0) / attempts.length)
  }

  const exportCSV = () => {
    const headers = ['Student ID', 'Name', 'University', 'Year Group', 'Gender', 'Age', 'Group', 'Pre CT', 'Pre Conf', 'Pre Comp', 'Post CT', 'Post Conf', 'Post Comp', 'Sim Avg%', 'Registered At']
    const rows = students.map(s => {
      const pre = getPreTest(s.id); const post = getPostTest(s.id)
      return [s.student_id, s.full_name, s.university, s.year_group, s.gender || '', s.age || '', s.group_type || '',
        pre?.total_ct_score || '', pre?.total_conf_score || '', pre?.total_comp_score || '',
        post?.total_ct_score || '', post?.total_conf_score || '', post?.total_comp_score || '',
        getSimScore(s.id) || '', new Date(s.created_at).toLocaleDateString()]
    })
    const csv = [headers, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = 'nurssim_data.csv'; a.click()
  }

  const stats = [
    { label: 'Total Students', value: students.length, icon: '👥', color: 'var(--primary)' },
    { label: 'Pre-Test Done', value: preTests.length, icon: '📋', color: 'var(--secondary)' },
    { label: 'Post-Test Done', value: postTests.length, icon: '📊', color: 'var(--accent)' },
    { label: 'Simulations Run', value: simAttempts.length, icon: '💻', color: 'var(--warning)' },
    { label: 'DSBL Group', value: students.filter(s => s.group_type === 'DSBL').length, icon: '🔬', color: 'var(--primary-light)' },
    { label: 'Traditional Group', value: students.filter(s => s.group_type === 'Traditional').length, icon: '📖', color: 'var(--neutral)' },
  ]

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="spinner" style={{ width: 36, height: 36 }} />
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Nav */}
      <nav style={{ background: 'var(--primary)', padding: '0 32px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 22 }}>⚕️</span>
          <span style={{ fontFamily: 'var(--font-heading)', color: 'white', fontWeight: 700, fontSize: 16 }}>NursSim Admin</span>
          <span style={{ background: 'rgba(255,255,255,0.2)', color: 'white', padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700 }}>RESEARCHER</span>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={exportCSV} style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.3)', color: 'white', padding: '8px 16px', borderRadius: 8, cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>⬇ Export CSV (SPSS)</button>
          <button onClick={() => navigate('/')} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: 'rgba(255,255,255,0.7)', padding: '8px 14px', borderRadius: 8, cursor: 'pointer', fontSize: 13 }}>Exit Admin</button>
        </div>
      </nav>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px' }}>
        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 24, fontWeight: 700, marginBottom: 24 }}>Research Dashboard</h1>

        {/* Stats grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 14, marginBottom: 28 }}>
          {stats.map(stat => (
            <div key={stat.label} style={{ background: 'var(--surface)', borderRadius: 12, padding: '16px', border: '1px solid var(--border-light)', borderTop: `3px solid ${stat.color}` }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>{stat.icon}</div>
              <div style={{ fontFamily: 'var(--font-heading)', fontSize: 24, fontWeight: 800, color: stat.color }}>{stat.value}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
          <select value={filterUni} onChange={e => setFilterUni(e.target.value)} className="form-input" style={{ width: 'auto', padding: '8px 12px' }}>
            <option value="All">All Universities</option>
            <option>University of Ghana</option>
            <option>Central University</option>
          </select>
          <select value={filterGroup} onChange={e => setFilterGroup(e.target.value)} className="form-input" style={{ width: 'auto', padding: '8px 12px' }}>
            <option value="All">All Groups</option>
            <option value="DSBL">DSBL Group</option>
            <option value="Traditional">Traditional Group</option>
          </select>
          <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>Showing {filtered.length} of {students.length} students</span>
        </div>

        {/* Table */}
        <div style={{ background: 'var(--surface)', borderRadius: 14, border: '1px solid var(--border-light)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: 'var(--bg)' }}>
                  {['Student', 'University', 'Year', 'Group', 'Pre-Test CT/Conf/Comp', 'Post-Test CT/Conf/Comp', 'Sim Avg', 'Status'].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 700, color: 'var(--text-muted)', fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.5, whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((s, i) => {
                  const pre = getPreTest(s.id); const post = getPostTest(s.id); const sim = getSimScore(s.id)
                  const status = post ? 'Complete' : pre ? 'In Progress' : 'Registered'
                  const statusColor = post ? 'var(--accent)' : pre ? 'var(--warning)' : 'var(--neutral)'
                  return (
                    <tr key={s.id} style={{ borderTop: '1px solid var(--border-light)', background: i % 2 === 0 ? 'var(--surface)' : 'var(--surface-2)' }}>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ fontWeight: 600 }}>{s.full_name}</div>
                        <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>{s.student_id}</div>
                      </td>
                      <td style={{ padding: '12px 16px', color: 'var(--text-secondary)' }}>{s.university?.replace('University of Ghana', 'UG').replace('Central University', 'CU')}</td>
                      <td style={{ padding: '12px 16px', color: 'var(--text-secondary)' }}>{s.year_group}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ padding: '3px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: s.group_type === 'DSBL' ? 'var(--primary-pale)' : 'var(--border-light)', color: s.group_type === 'DSBL' ? 'var(--primary)' : 'var(--neutral)' }}>
                          {s.group_type || '—'}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        {pre ? <span style={{ fontFamily: 'monospace', fontSize: 13 }}>{pre.total_ct_score} / {pre.total_conf_score} / {pre.total_comp_score}</span> : <span style={{ color: 'var(--text-muted)' }}>—</span>}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        {post ? <span style={{ fontFamily: 'monospace', fontSize: 13, color: 'var(--accent)', fontWeight: 700 }}>{post.total_ct_score} / {post.total_conf_score} / {post.total_comp_score}</span> : <span style={{ color: 'var(--text-muted)' }}>—</span>}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        {sim !== null ? <span style={{ fontWeight: 700, color: sim >= 70 ? 'var(--accent)' : 'var(--warning)' }}>{sim}%</span> : <span style={{ color: 'var(--text-muted)' }}>—</span>}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: `${statusColor}20`, color: statusColor }}>{status}</span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No students registered yet.</div>
            )}
          </div>
        </div>

        <p style={{ marginTop: 16, fontSize: 12, color: 'var(--text-muted)' }}>
          CT = Critical Thinking · Conf = Confidence · Comp = Competence · Scores are raw Likert totals · Export CSV for SPSS analysis
        </p>
      </div>
    </div>
  )
}
