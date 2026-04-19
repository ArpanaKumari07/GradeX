import React, { useEffect, useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getDoubtsByStudent } from '../services/doubtService'
import { getAllNotices } from '../services/noticeService'
import { getMarksByStudent } from '../services/marksService'
import { calcAvgPercentage, getPerformanceStatus, formatDate } from '../utils/helpers'
import StatCard from '../components/common/StatCard'
import Spinner from '../components/common/Spinner'
import Alert from '../components/common/Alert'

const StudentDashboard = () => {
  const { profile } = useAuth()
  const [doubts, setDoubts] = useState([])
  const [notices, setNotices] = useState([])
  const [marks, setMarks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!profile?.uid) return
    const load = async () => {
      try {
        const [d, n, m] = await Promise.all([
          getDoubtsByStudent(profile.uid),
          getAllNotices(),
          getMarksByStudent(profile.uid),
        ])
        setDoubts(d); setNotices(n); setMarks(m)
      } catch (err) {
        setError(err.message || 'Failed to load dashboard data.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [profile?.uid])

  const avgPercentage = useMemo(() => calcAvgPercentage(marks), [marks])
  const performance = useMemo(() => getPerformanceStatus(avgPercentage), [avgPercentage])
  const openDoubts = useMemo(() => doubts.filter((d) => d.status === 'open'), [doubts])
  const recentNotices = useMemo(() => notices.slice(0, 3), [notices])

  if (loading) return <div className="flex items-center justify-center h-64"><Spinner size="lg" /></div>

  return (
    <div className="flex flex-col gap-8 animate-slide-up">
      <div>
        <p className="text-sm text-secondary mb-1">Hello,</p>
        <h1 className="page-title">{profile?.name}</h1>
        <p className="text-sm text-muted mt-1">Here is your academic overview.</p>
      </div>

      {error && <Alert type="error" message={error} />}

      {/* Performance banner */}
      {marks.length > 0 && (
        <div className={`card border ${performance.bg.replace('bg-', 'border-').replace('/10', '/30')} ${performance.bg} flex items-center gap-5`}>
          <div className="flex-1">
            <p className="label">Overall Performance</p>
            <p className={`text-2xl font-display font-bold ${performance.color}`}>{performance.label}</p>
            <p className="text-sm text-secondary mt-0.5">Average score: {avgPercentage}% across {marks.length} subject{marks.length !== 1 ? 's' : ''}</p>
          </div>
          <div className="text-5xl font-display font-bold text-muted/20">{avgPercentage}%</div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard label="Subjects Tracked" value={marks.length} sub="With recorded marks" accent />
        <StatCard label="Doubts Raised" value={doubts.length} sub={`${openDoubts.length} awaiting reply`} />
        <StatCard label="Notices" value={notices.length} sub="From teachers" />
      </div>

      {/* Recent notices */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title">Recent Notices</h2>
          <Link to="/student/notices" className="text-xs text-brand-500 hover:text-brand-400 font-display font-semibold">View all</Link>
        </div>
        {recentNotices.length === 0 ? (
          <p className="text-sm text-secondary">No notices posted yet.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {recentNotices.map((n) => (
              <div key={n.id} className="card">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display font-semibold text-primary mb-0.5">{n.title}</p>
                    <p className="text-sm text-secondary line-clamp-2">{n.content}</p>
                  </div>
                  <span className="badge bg-secondary text-muted shrink-0">{n.category}</span>
                </div>
                <p className="text-xs text-muted mt-3">Posted by {n.teacherName} &middot; {formatDate(n.createdAt)}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent doubts */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title">My Recent Doubts</h2>
          <Link to="/student/doubts" className="text-xs text-brand-500 hover:text-brand-400 font-display font-semibold">View all</Link>
        </div>
        {doubts.length === 0 ? (
          <p className="text-sm text-secondary">You haven't submitted any doubts yet.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {doubts.slice(0, 3).map((d) => (
              <div key={d.id} className="card">
                <div className="flex items-center gap-2 mb-1">
                  <span className="badge bg-secondary text-muted">{d.subject}</span>
                  <span className={`badge ${d.status === 'open' ? 'bg-amber-500/10 text-amber-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                    {d.status}
                  </span>
                </div>
                <p className="text-sm text-primary font-medium">{d.question}</p>
                {d.reply && (
                  <div className="mt-3 pl-3 border-l-2 border-brand-500">
                    <p className="text-xs text-muted mb-0.5">Teacher's reply</p>
                    <p className="text-sm text-secondary">{d.reply}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default StudentDashboard
