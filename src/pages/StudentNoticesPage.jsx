import React, { useState, useMemo } from 'react'
import { useNotices } from '../hooks/useNotices'
import { formatDate, NOTICE_CATEGORIES } from '../utils/helpers'
import Alert from '../components/common/Alert'
import EmptyState from '../components/common/EmptyState'
import Spinner from '../components/common/Spinner'

const categoryColors = {
  General: 'bg-secondary text-muted',
  Exam: 'bg-red-500/10 text-red-500',
  Holiday: 'bg-emerald-500/10 text-emerald-500',
  Assignment: 'bg-brand-500/10 text-brand-500',
  Event: 'bg-purple-500/10 text-purple-400',
  Urgent: 'bg-orange-500/10 text-orange-500',
}

const StudentNoticesPage = () => {
  const { notices, loading, error } = useNotices()
  const [filter, setFilter] = useState('All')

  const filtered = useMemo(() => {
    if (filter === 'All') return notices
    return notices.filter((n) => n.category === filter)
  }, [notices, filter])

  return (
    <div className="flex flex-col gap-6 animate-slide-up">
      <div>
        <h1 className="page-title">Notice Board</h1>
        <p className="text-sm text-secondary mt-1">Stay updated with announcements from your teachers.</p>
      </div>

      {error && <Alert type="error" message={error} />}

      {/* Category filters */}
      <div className="flex flex-wrap gap-2">
        {['All', ...NOTICE_CATEGORIES].map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-3 py-1.5 rounded-xl text-xs font-display font-semibold transition-all border ${
              filter === cat ? 'bg-brand-600 border-brand-600 text-white' : 'bg-secondary border-default text-secondary hover:border-brand-500'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>}
          title="No notices"
          description="No notices have been posted yet."
        />
      ) : (
        <div className="flex flex-col gap-4">
          {filtered.map((n) => (
            <div key={n.id} className="card">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <h3 className="font-display font-semibold text-primary">{n.title}</h3>
                <span className={`badge ${categoryColors[n.category] || 'bg-secondary text-muted'}`}>{n.category}</span>
              </div>
              <p className="text-sm text-secondary whitespace-pre-wrap">{n.content}</p>
              <p className="text-xs text-muted mt-3">Posted by {n.teacherName} &middot; {formatDate(n.createdAt)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default StudentNoticesPage
