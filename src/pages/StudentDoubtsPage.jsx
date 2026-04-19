import React, { useState, useCallback } from 'react'
import { useDoubts } from '../hooks/useDoubts'
import { useAuth } from '../context/AuthContext'
import { createDoubt, deleteDoubt, updateDoubt } from '../services/doubtService'
import { formatDateTime, SUBJECTS } from '../utils/helpers'
import Modal from '../components/common/Modal'
import Alert from '../components/common/Alert'
import EmptyState from '../components/common/EmptyState'
import Spinner from '../components/common/Spinner'

const StudentDoubtsPage = () => {
  const { profile } = useAuth()
  const { doubts, loading, error, refetch } = useDoubts('student', profile?.uid)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ subject: '', question: '' })
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState('')
  const [success, setSuccess] = useState('')

  const set = (field) => (e) => setForm((p) => ({ ...p, [field]: e.target.value }))

  const openNew = useCallback(() => {
    setEditing(null)
    setForm({ subject: SUBJECTS[0], question: '' })
    setErr('')
    setModalOpen(true)
  }, [])

  const openEdit = useCallback((doubt) => {
    setEditing(doubt)
    setForm({ subject: doubt.subject, question: doubt.question })
    setErr('')
    setModalOpen(true)
  }, [])

  const handleSubmit = useCallback(async () => {
    if (!form.subject || !form.question.trim()) { setErr('All fields are required.'); return }
    try {
      setSaving(true)
      if (editing) {
        await updateDoubt(editing.id, { subject: form.subject, question: form.question.trim() })
        setSuccess('Doubt updated.')
      } else {
        await createDoubt({ studentId: profile.uid, studentName: profile.name, ...form })
        setSuccess('Doubt submitted successfully.')
      }
      setModalOpen(false)
      refetch()
    } catch (e) {
      setErr(e.message)
    } finally {
      setSaving(false)
    }
  }, [form, editing, profile, refetch])

  const handleDelete = useCallback(async (id) => {
    if (!window.confirm('Delete this doubt?')) return
    try {
      await deleteDoubt(id)
      refetch()
    } catch (e) {
      setErr(e.message || 'Failed to delete doubt.')
    }
  }, [refetch])

  return (
    <div className="flex flex-col gap-6 animate-slide-up">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="page-title">My Doubts</h1>
          <p className="text-sm text-secondary mt-1">Submit questions and track teacher replies.</p>
        </div>
        <button onClick={openNew} className="btn-primary shrink-0">+ New Doubt</button>
      </div>

      {success && <Alert type="success" message={success} onDismiss={() => setSuccess('')} />}
      {error && <Alert type="error" message={error} />}

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : doubts.length === 0 ? (
        <EmptyState
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          title="No doubts yet"
          description="Ask your first question and a teacher will respond."
          action={<button onClick={openNew} className="btn-primary">Submit a Doubt</button>}
        />
      ) : (
        <div className="flex flex-col gap-4">
          {doubts.map((d) => (
            <div key={d.id} className="card">
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="badge bg-secondary text-muted">{d.subject}</span>
                    <span className={`badge ${d.status === 'open' ? 'bg-amber-500/10 text-amber-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                      {d.status}
                    </span>
                    <span className="text-xs text-muted">{formatDateTime(d.createdAt)}</span>
                  </div>
                  <p className="text-sm text-primary font-medium mb-3">{d.question}</p>
                  {d.reply ? (
                    <div className="pl-3 border-l-2 border-brand-500">
                      <p className="text-xs text-muted mb-1">Teacher's reply &middot; {formatDateTime(d.repliedAt)}</p>
                      <p className="text-sm text-secondary">{d.reply}</p>
                    </div>
                  ) : (
                    <p className="text-xs text-muted italic">Awaiting teacher's reply...</p>
                  )}
                </div>
                {d.status === 'open' && (
                  <div className="flex flex-col gap-1 shrink-0">
                    <button onClick={() => openEdit(d)} className="btn-secondary text-xs px-3 py-1.5">Edit</button>
                    <button onClick={() => handleDelete(d.id)} className="btn-danger text-xs px-3 py-1.5">Delete</button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Doubt' : 'Submit a Doubt'}>
        <div className="flex flex-col gap-4">
          {err && <Alert type="error" message={err} onDismiss={() => setErr('')} />}
          <div>
            <label className="label">Subject</label>
            <select className="input-field" value={form.subject} onChange={set('subject')}>
              {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Your Question</label>
            <textarea
              className="input-field resize-none"
              rows={4}
              placeholder="Describe your doubt clearly..."
              value={form.question}
              onChange={set('question')}
            />
          </div>
          <div className="flex gap-2 justify-end">
            <button onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleSubmit} disabled={saving} className="btn-primary flex items-center gap-2">
              {saving && <Spinner size="sm" />}
              {saving ? 'Submitting...' : editing ? 'Update' : 'Submit'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default StudentDoubtsPage
