import React, { useState, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { registerUser } from '../services/authService'
import { useTheme } from '../context/ThemeContext'
import Alert from '../components/common/Alert'
import Spinner from '../components/common/Spinner'

const SignupPage = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { dark, toggleTheme } = useTheme()

  const set = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }))

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault()
    setError('')
    if (!form.name || !form.email || !form.password) { setError('All fields are required.'); return }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return }
    try {
      setLoading(true)
      await registerUser(form)
      navigate(form.role === 'teacher' ? '/teacher/dashboard' : '/student/dashboard', { replace: true })
    } catch (err) {
      const msg = err.code === 'auth/email-already-in-use' ? 'This email is already registered.' : err.message
      setError(msg)
    } finally {
      setLoading(false)
    }
  }, [form, navigate])

  return (
    <div className="min-h-screen bg-primary flex items-center justify-center p-4">
      <button
        onClick={toggleTheme}
        className="fixed top-4 right-4 w-9 h-9 rounded-xl bg-secondary border border-default flex items-center justify-center text-secondary hover:text-primary transition-colors"
      >
        {dark ? (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
          </svg>
        ) : (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
          </svg>
        )}
      </button>

      <div className="w-full max-w-sm animate-slide-up">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center">
            <span className="text-white font-display font-bold">A</span>
          </div>
          <div>
            <p className="font-display font-bold text-lg text-primary leading-none">AcademIQ</p>
            <p className="text-xs text-muted">Academic Interaction Portal</p>
          </div>
        </div>

        <div className="card">
          <h1 className="text-xl font-display font-bold text-primary mb-1">Create account</h1>
          <p className="text-sm text-secondary mb-6">Join the academic portal</p>

          {error && <div className="mb-4"><Alert type="error" message={error} onDismiss={() => setError('')} /></div>}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="label">Full Name</label>
              <input type="text" className="input-field" placeholder="John Doe" value={form.name} onChange={set('name')} autoFocus />
            </div>
            <div>
              <label className="label">Email Address</label>
              <input type="email" className="input-field" placeholder="you@example.com" value={form.email} onChange={set('email')} />
            </div>
            <div>
              <label className="label">Password</label>
              <input type="password" className="input-field" placeholder="Min. 6 characters" value={form.password} onChange={set('password')} />
            </div>
            <div>
              <label className="label">I am a</label>
              <div className="grid grid-cols-2 gap-2 mt-1">
                {['student', 'teacher'].map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, role }))}
                    className={`py-2.5 rounded-xl text-sm font-display font-semibold border transition-all ${
                      form.role === role
                        ? 'bg-brand-600 border-brand-600 text-white'
                        : 'bg-secondary border-default text-secondary hover:border-brand-500'
                    }`}
                  >
                    {role.charAt(0).toUpperCase() + role.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 mt-1">
              {loading && <Spinner size="sm" />}
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-secondary mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-500 hover:text-brand-400 font-semibold">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default SignupPage
