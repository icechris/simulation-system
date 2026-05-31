import { useNavigate } from 'react-router-dom'

export default function Landing() {
  const navigate = useNavigate()

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #1B4F72 0%, #2E86AB 50%, #17A589 100%)', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <header style={{ padding: '20px 40px', display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 40, height: 40, background: 'white', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>⚕️</div>
        <div>
          <div style={{ color: 'white', fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 16, letterSpacing: 0.3 }}>NursSim Ghana</div>
          <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11 }}>Digital Simulation Platform</div>
        </div>
      </header>

      {/* Hero */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', textAlign: 'center' }}>
        <div className="animate-fade">
          {/* Badge */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 20, padding: '6px 16px', marginBottom: 28 }}>
            <span style={{ fontSize: 12 }}>🇬🇭</span>
            <span style={{ color: 'white', fontSize: 12, fontWeight: 600 }}>University of Ghana & Central University</span>
          </div>

          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(32px, 5vw, 58px)', fontWeight: 800, color: 'white', marginBottom: 16, lineHeight: 1.1 }}>
            Clinical Simulation<br />
            <span style={{ color: '#7DDECC' }}>Learning Platform</span>
          </h1>

          <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 'clamp(15px, 2vw, 18px)', maxWidth: 520, margin: '0 auto 48px', lineHeight: 1.7 }}>
            Practice essential nursing procedures in a safe, digital environment. Build your critical thinking, confidence, and clinical competence.
          </p>

          {/* CTA Cards */}
          <div style={{ display: 'flex', gap: 20, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 48 }}>
            <button
              onClick={() => navigate('/register')}
              style={{ background: 'white', color: 'var(--primary)', border: 'none', borderRadius: 14, padding: '20px 36px', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 8px 32px rgba(0,0,0,0.15)' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.2)' }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.15)' }}
            >
              <div style={{ fontSize: 28, marginBottom: 8 }}>👩‍⚕️</div>
              <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 17, marginBottom: 4 }}>I'm a Student</div>
              <div style={{ fontSize: 13, color: 'var(--neutral)', fontWeight: 400 }}>Register or continue learning</div>
            </button>

            <button
              onClick={() => navigate('/login')}
              style={{ background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(10px)', color: 'white', border: '2px solid rgba(255,255,255,0.35)', borderRadius: 14, padding: '20px 36px', cursor: 'pointer', transition: 'all 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.2)'; e.currentTarget.style.transform = 'translateY(-3px)' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; e.currentTarget.style.transform = 'translateY(0)' }}
            >
              <div style={{ fontSize: 28, marginBottom: 8 }}>🔬</div>
              <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 17, marginBottom: 4 }}>Researcher / Admin</div>
              <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', fontWeight: 400 }}>View data and analytics</div>
            </button>
          </div>
        </div>

        {/* Stats bar */}
        <div style={{ display: 'flex', gap: 40, justifyContent: 'center', flexWrap: 'wrap' }}>
          {[
            { value: '5', label: 'Clinical Procedures' },
            { value: '3', label: 'Outcome Variables' },
            { value: '252', label: 'Study Participants' },
          ].map(stat => (
            <div key={stat.label} style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-heading)', fontSize: 28, fontWeight: 800, color: 'white' }}>{stat.value}</div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.65)' }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer style={{ padding: '20px 40px', textAlign: 'center' }}>
        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12 }}>
          NursSim Ghana · Effects of Digital Simulation-Based Learning Research Study · 2025
        </p>
      </footer>
    </div>
  )
}
