import React, { useMemo } from 'react'
import { useMarks } from '../hooks/useMarks'
import { useAuth } from '../context/AuthContext'
import { formatDate, calcAvgPercentage, getPerformanceStatus } from '../utils/helpers'
import Alert from '../components/common/Alert'
import EmptyState from '../components/common/EmptyState'
import Spinner from '../components/common/Spinner'

const StudentMarksPage = () => {
  const { profile } = useAuth()
  const { marks, loading, error } = useMarks('student', profile?.uid)

  const avgPercentage = useMemo(() => calcAvgPercentage(marks), [marks])
  const performance = useMemo(() => getPerformanceStatus(avgPercentage), [avgPercentage])

  const subjectData = useMemo(() => {
    const map = {}
    marks.forEach((m) => {
      if (!map[m.subject]) map[m.subject] = []
      map[m.subject].push(m)
    })
    return Object.entries(map).map(([subject, entries]) => ({
      subject,
      entries,
      avg: calcAvgPercentage(entries),
    })).sort((a, b) => b.avg - a.avg)
  }, [marks])

  if (loading) {
    return (
      <div className="flex flex-col gap-6 animate-slide-up">
        <div>
          <h1 className="page-title">My Marks</h1>
          <p className="text-sm text-secondary mt-1">Your academic performance across all subjects.</p>
        </div>
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 animate-slide-up">
      <div>
        <h1 className="page-title">My Marks</h1>
        <p className="text-sm text-secondary mt-1">Your academic performance across all subjects.</p>
      </div>

      {error && <Alert type="error" message={error} />}

      {marks.length === 0 ? (
        <EmptyState
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>}
          title="No marks recorded yet"
          description="Your teacher hasn't added any marks yet. Check back later."
        />
      ) : (
        <>
          {/* Performance banner */}
          <div className={`card border ${performance.color.replace('text-', 'border-').replace('500', '500/30')} flex items-center gap-6`}>
            <div className="flex-1">
              <p className="label">Overall Performance Status</p>
              <p className={`text-2xl font-display font-bold ${performance.color}`}>{performance.label}</p>
              <p className="text-sm text-secondary mt-1">Average score across {marks.length} subject entries</p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-4xl font-display font-bold text-primary">{avgPercentage}%</p>
              <p className="text-xs text-muted mt-1">Overall avg.</p>
            </div>
          </div>

          {/* Subject-wise breakdown */}
          {subjectData.length > 0 && (
            <div>
              <h2 className="section-title mb-4">Subject Breakdown</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {subjectData.map(({ subject, entries, avg }) => {
                  const status = getPerformanceStatus(avg)
                  return (
                    <div key={subject} className="card">
                      <div className="flex items-center justify-between mb-3">
                        <p className="font-display font-semibold text-primary">{subject}</p>
                        <span className={`badge ${status.bg} ${status.color}`}>{avg}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden mb-3">
                        <div className="h-full bg-brand-500 rounded-full transition-all duration-500" style={{ width: `${avg}%` }} />
                      </div>
                      <div className="flex flex-col gap-1">
                        {entries.map((e) => (
                          <div key={e.id} className="flex items-center justify-between text-xs">
                            <span className="text-muted">{formatDate(e.createdAt)}</span>
                            <span className="font-mono text-primary">{e.marks}/{e.maxMarks}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* All marks table */}
          <div>
            <h2 className="section-title mb-4">All Entries</h2>
            <div className="card p-0 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-default">
                    {['Subject', 'Score', 'Percentage', 'Date'].map((h) => (
                      <th key={h} className="text-left px-5 py-3 text-xs font-display font-semibold text-muted uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {marks.map((m, i) => {
                    const pct = Math.round((m.marks / m.maxMarks) * 100)
                    const status = getPerformanceStatus(pct)
                    return (
                      <tr key={m.id} className={`border-b border-default last:border-0 ${i % 2 === 0 ? '' : 'bg-secondary/20'}`}>
                        <td className="px-5 py-3 font-display font-medium text-primary">{m.subject}</td>
                        <td className="px-5 py-3 font-mono text-primary">{m.marks}/{m.maxMarks}</td>
                        <td className="px-5 py-3">
                          <span className={`badge ${status.bg} ${status.color}`}>{pct}%</span>
                        </td>
                        <td className="px-5 py-3 text-muted">{formatDate(m.createdAt)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default StudentMarksPage
