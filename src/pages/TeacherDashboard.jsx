import React, { useEffect, useState, useMemo } from 'react'
import { useAuth } from '../context/AuthContext'
import { getAllDoubts } from '../services/doubtService'
import { getAllNotices } from '../services/noticeService'
import { getAllMarks } from '../services/marksService'
import { getStudents } from '../services/userService'
import { calcAvgPercentage, getPerformanceStatus, formatDate } from '../utils/helpers'
import StatCard from '../components/common/StatCard'
import Spinner from '../components/common/Spinner'

const TeacherDashboard = () => {
  const { profile } = useAuth()
  const [doubts, setDoubts] = useState([])
  const [notices, setNotices] = useState([])
  const [marks, setMarks] = useState([])
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [d, n, m, s] = await Promise.all([getAllDoubts(), getAllNotices(), getAllMarks(), getStudents()])
        setDoubts(d); setNotices(n); setMarks(m); setStudents(s)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const openDoubts = useMemo(() => doubts.filter((d) => d.status === 'open'), [doubts])
  const resolvedDoubts = useMemo(() => doubts.filter((d) => d.status === 'resolved'), [doubts])

  const studentPerformance = useMemo(() => {
    return students.map((s) => {
      const studentMarks = marks.filter((m) => m.studentId === s.uid)
      const avg = calcAvgPercentage(studentMarks)
      return { ...s, avg, status: getPerformanceStatus(avg), subjects: studentMarks.length }
    }).sort((a, b) => b.avg - a.avg)
  }, [students, marks])

  if (loading) return (
    <div className="flex items-center justify-center h-64"><Spinner size="lg" /></div>
  )

  return (
    <div className="flex flex-col gap-8 animate-slide-up">
      <div>
        <p className="text-sm text-secondary mb-1">Good to see you,</p>
        <h1 className="page-title">{profile?.name}</h1>
        <p className="text-sm text-muted mt-1">Here's what's happening in your classes today.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Students" value={students.length} sub="Registered learners" accent />
        <StatCard label="Open Doubts" value={openDoubts.length} sub={`${resolvedDoubts.length} resolved`} />
        <StatCard label="Notices Posted" value={notices.length} sub="All time" />
        <StatCard label="Marks Entries" value={marks.length} sub="Across all students" />
      </div>

      {/* Recent doubts */}
      <div>
        <h2 className="section-title mb-4">Recent Doubts</h2>
        {doubts.length === 0 ? (
          <p className="text-sm text-secondary">No doubts submitted yet.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {doubts.slice(0, 5).map((d) => (
              <div key={d.id} className="card flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-display font-semibold text-primary truncate">{d.studentName}</span>
                    <span className={`badge ${d.status === 'open' ? 'bg-amber-500/10 text-amber-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                      {d.status}
                    </span>
                    <span className="badge bg-secondary text-muted">{d.subject}</span>
                  </div>
                  <p className="text-sm text-secondary truncate">{d.question}</p>
                </div>
                <p className="text-xs text-muted shrink-0">{formatDate(d.createdAt)}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Student performance overview */}
      <div>
        <h2 className="section-title mb-4">Student Performance</h2>
        {studentPerformance.length === 0 ? (
          <p className="text-sm text-secondary">No student data available.</p>
        ) : (
          <div className="card p-0 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-default">
                  <th className="text-left px-5 py-3 text-xs font-display font-semibold text-muted uppercase tracking-wider">Student</th>
                  <th className="text-left px-5 py-3 text-xs font-display font-semibold text-muted uppercase tracking-wider">Avg Score</th>
                  <th className="text-left px-5 py-3 text-xs font-display font-semibold text-muted uppercase tracking-wider hidden sm:table-cell">Subjects</th>
                  <th className="text-left px-5 py-3 text-xs font-display font-semibold text-muted uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody>
                {studentPerformance.map((s, i) => (
                  <tr key={s.uid} className={`border-b border-default last:border-0 ${i % 2 === 0 ? '' : 'bg-secondary/30'}`}>
                    <td className="px-5 py-3 font-display font-medium text-primary">{s.name}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-1.5 rounded-full bg-secondary overflow-hidden">
                          <div className="h-full rounded-full bg-brand-500" style={{ width: `${s.avg}%` }} />
                        </div>
                        <span className="font-mono text-xs text-primary">{s.avg}%</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-muted hidden sm:table-cell">{s.subjects}</td>
                    <td className="px-5 py-3">
                      <span className={`badge ${s.status.bg} ${s.status.color}`}>{s.status.label}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default TeacherDashboard
