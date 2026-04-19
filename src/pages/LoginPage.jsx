import React, { useState, useCallback, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { loginUser } from '../services/authService'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import Alert from '../components/common/Alert'
import Spinner from '../components/common/Spinner'

const LoginPage = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const emailRef = useRef(null)
  const navigate = useNavigate()
  const { profile } = useAuth()
  const { dark, toggleTheme } = useTheme()

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault()
    setError('')
    if (!email || !password) { setError('Please fill in all fields.'); return }
    try {
      setLoading(true)
      await loginUser({ email, password })
      // redirect handled by auth state + profile load
    } catch (err) {
      const msg = err.code === 'auth/invalid-credential' ? 'Invalid email or password.' : err.message
      setError(msg)
    } finally {
      setLoading(false)
    }
  }, [email, password])

  // If already logged in, redirect
  React.useEffect(() => {
    if (profile) {
      navigate(profile.role === 'teacher' ? '/teacher/dashboard' : '/student/dashboard', { replace: true })
    }
  }, [profile, navigate])

  return (
    <div className="min-h-screen bg-primary flex items-center justify-center p-4">
      {/* Theme toggle */}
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
        {/* Logo */}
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
          <h1 className="text-xl font-display font-bold text-primary mb-1">Welcome back</h1>
          <p className="text-sm text-secondary mb-6">Sign in to your account</p>

          {error && <div className="mb-4"><Alert type="error" message={error} onDismiss={() => setError('')} /></div>}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="label">Email Address</label>
              <input
                ref={emailRef}
                type="email"
                className="input-field"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                autoFocus
              />
            </div>
            <div>
              <label className="label">Password</label>
              <input
                type="password"
                className="input-field"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 mt-1">
              {loading && <Spinner size="sm" />}
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm text-secondary mt-5">
            No account?{' '}
            <Link to="/signup" className="text-brand-500 hover:text-brand-400 font-semibold">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
