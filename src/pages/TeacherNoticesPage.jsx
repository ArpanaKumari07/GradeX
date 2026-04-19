import React, { useState, useCallback } from 'react'
import { useNotices } from '../hooks/useNotices'
import { useAuth } from '../context/AuthContext'
import { createNotice, updateNotice, deleteNotice } from '../services/noticeService'
import { formatDate, NOTICE_CATEGORIES } from '../utils/helpers'
import Modal from '../components/common/Modal'
import Alert from '../components/common/Alert'
import EmptyState from '../components/common/EmptyState'
import Spinner from '../components/common/Spinner'

const TeacherNoticesPage = () => {
  const { profile } = useAuth()
  const { notices, loading, error, refetch } = useNotices()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ title: '', content: '', category: 'General' })
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState('')
  const [success, setSuccess] = useState('')

  const set = (field) => (e) => setForm((p) => ({ ...p, [field]: e.target.value }))

  const openNew = useCallback(() => {
    setEditing(null)
    setForm({ title: '', content: '', category: 'General' })
    setErr('')
    setModalOpen(true)
  }, [])

  const openEdit = useCallback((notice) => {
    setEditing(notice)
    setForm({ title: notice.title, content: notice.content, category: notice.category })
    setErr('')
    setModalOpen(true)
  }, [])

  const handleSubmit = useCallback(async () => {
    if (!form.title.trim() || !form.content.trim()) { setErr('Title and content are required.'); return }
    try {
      setSaving(true)
      if (editing) {
        await updateNotice(editing.id, form)
        setSuccess('Notice updated.')
      } else {
        await createNotice({ teacherId: profile.uid, teacherName: profile.name, ...form })
        setSuccess('Notice posted successfully.')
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
    if (!window.confirm('Delete this notice?')) return
    try {
      await deleteNotice(id)
      refetch()
    } catch (e) {
      setErr(e.message || 'Failed to delete notice.')
    }
  }, [refetch])

  const categoryColors = {
    General: 'bg-secondary text-muted',
    Exam: 'bg-red-500/10 text-red-500',
    Holiday: 'bg-emerald-500/10 text-emerald-500',
    Assignment: 'bg-brand-500/10 text-brand-500',
    Event: 'bg-purple-500/10 text-purple-400',
    Urgent: 'bg-orange-500/10 text-orange-500',
  }

  return (
    <div className="flex flex-col gap-6 animate-slide-up">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="page-title">Notice Board</h1>
          <p className="text-sm text-secondary mt-1">Post and manage announcements for students.</p>
        </div>
        <button onClick={openNew} className="btn-primary shrink-0">+ New Notice</button>
      </div>

      {success && <Alert type="success" message={success} onDismiss={() => setSuccess('')} />}
      {error && <Alert type="error" message={error} />}

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : notices.length === 0 ? (
        <EmptyState
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>}
          title="No notices yet"
          description="Post your first announcement."
          action={<button onClick={openNew} className="btn-primary">Post Notice</button>}
        />
      ) : (
        <div className="flex flex-col gap-4">
          {notices.map((n) => (
            <div key={n.id} className="card">
              <div className="flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <h3 className="font-display font-semibold text-primary">{n.title}</h3>
                    <span className={`badge ${categoryColors[n.category] || 'bg-secondary text-muted'}`}>{n.category}</span>
                  </div>
                  <p className="text-sm text-secondary whitespace-pre-wrap">{n.content}</p>
                  <p className="text-xs text-muted mt-3">{formatDate(n.createdAt)}</p>
                </div>
                <div className="flex flex-col gap-1 shrink-0">
                  <button onClick={() => openEdit(n)} className="btn-secondary text-xs px-3 py-1.5">Edit</button>
                  <button onClick={() => handleDelete(n.id)} className="btn-danger text-xs px-3 py-1.5">Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Notice' : 'Post Notice'}>
        <div className="flex flex-col gap-4">
          {err && <Alert type="error" message={err} onDismiss={() => setErr('')} />}
          <div>
            <label className="label">Title</label>
            <input type="text" className="input-field" placeholder="Notice title" value={form.title} onChange={set('title')} />
          </div>
          <div>
            <label className="label">Category</label>
            <select className="input-field" value={form.category} onChange={set('category')}>
              {NOTICE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Content</label>
            <textarea className="input-field resize-none" rows={4} placeholder="Write the notice content..." value={form.content} onChange={set('content')} />
          </div>
          <div className="flex gap-2 justify-end">
            <button onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleSubmit} disabled={saving} className="btn-primary flex items-center gap-2">
              {saving && <Spinner size="sm" />}
              {saving ? 'Saving...' : editing ? 'Update' : 'Post Notice'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default TeacherNoticesPage
