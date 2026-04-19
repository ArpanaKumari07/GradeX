import React, { useState, useMemo, useCallback, useRef } from 'react'
import { useDoubts } from '../hooks/useDoubts'
import { useAuth } from '../context/AuthContext'
import { replyToDoubt, deleteDoubt } from '../services/doubtService'
import { formatDateTime } from '../utils/helpers'
import Modal from '../components/common/Modal'
import Alert from '../components/common/Alert'
import EmptyState from '../components/common/EmptyState'
import Spinner from '../components/common/Spinner'

const TeacherDoubtsPage = () => {
  const { profile } = useAuth()
  const { doubts, loading, error, refetch } = useDoubts('teacher', profile?.uid)
  const [filter, setFilter] = useState('all')
  const [selected, setSelected] = useState(null)
  const [reply, setReply] = useState('')
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState('')
  const [err, setErr] = useState('')
  const replyRef = useRef(null)

  const filtered = useMemo(() => {
    if (filter === 'all') return doubts
    return doubts.filter((d) => d.status === filter)
  }, [doubts, filter])

  const openReply = useCallback((doubt) => {
    setSelected(doubt)
    setReply(doubt.reply || '')
    setErr('')
    setTimeout(() => replyRef.current?.focus(), 100)
  }, [])

  const handleReply = useCallback(async () => {
    if (!reply.trim()) { setErr('Reply cannot be empty.'); return }
    try {
      setSaving(true)
      await replyToDoubt(selected.id, reply.trim())
      setSuccess('Reply submitted successfully.')
      setSelected(null)
      refetch()
    } catch (e) {
      setErr(e.message)
    } finally {
      setSaving(false)
    }
  }, [reply, selected, refetch])

  const handleDelete = useCallback(async (id) => {
    if (!window.confirm('Delete this doubt?')) return
    try {
      await deleteDoubt(id)
      refetch()
    } catch (e) {
      setErr(e.message)
    }
  }, [refetch])

  const counts = useMemo(() => ({
    all: doubts.length,
    open: doubts.filter((d) => d.status === 'open').length,
    resolved: doubts.filter((d) => d.status === 'resolved').length,
  }), [doubts])

  return (
    <div className="flex flex-col gap-6 animate-slide-up">
      <div>
        <h1 className="page-title">Student Doubts</h1>
        <p className="text-sm text-secondary mt-1">Review and respond to student questions.</p>
      </div>

      {success && <Alert type="success" message={success} onDismiss={() => setSuccess('')} />}
      {err && <Alert type="error" message={err} onDismiss={() => setErr('')} />}

      {/* Filters */}
      <div className="flex gap-2">
        {['all', 'open', 'resolved'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-xl text-sm font-display font-semibold transition-all border ${
              filter === f ? 'bg-brand-600 border-brand-600 text-white' : 'bg-secondary border-default text-secondary hover:border-brand-500'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)} ({counts[f]})
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          title="No doubts found"
          description="No doubts match the current filter."
        />
      ) : (
        <div className="flex flex-col gap-4">
          {filtered.map((d) => (
            <div key={d.id} className="card">
              <div className="flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="font-display font-semibold text-primary">{d.studentName}</span>
                    <span className="badge bg-secondary text-muted">{d.subject}</span>
                    <span className={`badge ${d.status === 'open' ? 'bg-amber-500/10 text-amber-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                      {d.status}
                    </span>
                  </div>
                  <p className="text-sm text-primary mb-1">{d.question}</p>
                  <p className="text-xs text-muted">{formatDateTime(d.createdAt)}</p>

                  {d.reply && (
                    <div className="mt-3 pl-3 border-l-2 border-brand-500">
                      <p className="text-xs text-muted mb-1">Your reply &middot; {formatDateTime(d.repliedAt)}</p>
                      <p className="text-sm text-secondary">{d.reply}</p>
                    </div>
                  )}
                </div>
                <div className="flex flex-col gap-1 shrink-0">
                  <button
                    onClick={() => openReply(d)}
                    className="btn-primary text-xs px-3 py-1.5"
                  >
                    {d.reply ? 'Edit Reply' : 'Reply'}
                  </button>
                  <button onClick={() => handleDelete(d.id)} className="btn-danger text-xs px-3 py-1.5">
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reply modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title="Reply to Doubt">
        {selected && (
          <div className="flex flex-col gap-4">
            <div className="bg-secondary rounded-xl p-4">
              <p className="text-xs text-muted mb-1">{selected.studentName} &middot; {selected.subject}</p>
              <p className="text-sm text-primary">{selected.question}</p>
            </div>
            {err && <Alert type="error" message={err} onDismiss={() => setErr('')} />}
            <div>
              <label className="label">Your Reply</label>
              <textarea
                ref={replyRef}
                className="input-field resize-none"
                rows={4}
                placeholder="Write a clear and helpful reply..."
                value={reply}
                onChange={(e) => setReply(e.target.value)}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setSelected(null)} className="btn-secondary">Cancel</button>
              <button onClick={handleReply} disabled={saving} className="btn-primary flex items-center gap-2">
                {saving && <Spinner size="sm" />}
                {saving ? 'Submitting...' : 'Submit Reply'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default TeacherDoubtsPage
