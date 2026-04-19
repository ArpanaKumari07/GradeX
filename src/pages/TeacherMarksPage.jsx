import React, { useState, useCallback, useMemo, useEffect } from 'react'
import { useMarks } from '../hooks/useMarks'
import { useAuth } from '../context/AuthContext'
import { addMarks, updateMarks, deleteMarks } from '../services/marksService'
import { getStudents } from '../services/userService'
import { formatDate, SUBJECTS, calcAvgPercentage, getPerformanceStatus } from '../utils/helpers'
import Modal from '../components/common/Modal'
import Alert from '../components/common/Alert'
import EmptyState from '../components/common/EmptyState'
import Spinner from '../components/common/Spinner'

const TeacherMarksPage = () => {
  const { profile } = useAuth()
  const { marks, loading, error, refetch } = useMarks('teacher', profile?.uid)
  const [students, setStudents] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ studentId: '', studentName: '', subject: SUBJECTS[0], marks: '', maxMarks: '100' })
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState('')
  const [success, setSuccess] = useState('')
  const [viewStudent, setViewStudent] = useState('all')

  useEffect(() => {
    getStudents().then(setStudents)
  }, [])

  const set = (field) => (e) => setForm((p) => ({ ...p, [field]: e.target.value }))

  const openNew = useCallback(() => {
    setEditing(null)
    setForm({ studentId: '', studentName: '', subject: SUBJECTS[0], marks: '', maxMarks: '100' })
    setErr('')
    setModalOpen(true)
  }, [])

  const openEdit = useCallback((m) => {
    setEditing(m)
    setForm({ studentId: m.studentId, studentName: m.studentName, subject: m.subject, marks: String(m.marks), maxMarks: String(m.maxMarks) })
    setErr('')
    setModalOpen(true)
  }, [])

  const handleStudentChange = useCallback((e) => {
    const student = students.find((s) => s.uid === e.target.value)
    if (student) {
      setForm((p) => ({ ...p, studentId: student.uid, studentName: student.name }))
    }
  }, [students])

  const handleSubmit = useCallback(async () => {
    if (!form.studentId || !form.subject || !form.marks || !form.maxMarks) { setErr('All fields are required.'); return }
    if (Number(form.marks) > Number(form.maxMarks)) { setErr('Marks cannot exceed max marks.'); return }
    try {
      setSaving(true)
      if (editing) {
        await updateMarks(editing.id, form)
        setSuccess('Marks updated.')
      } else {
        await addMarks({ ...form, teacherId: profile.uid })
        setSuccess('Marks added successfully.')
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
    if (!window.confirm('Delete this marks entry?')) return
    try {
      await deleteMarks(id)
      refetch()
    } catch (e) {
      setErr(e.message || 'Failed to delete marks entry.')
    }
  }, [refetch])

  const filteredMarks = useMemo(() => {
    if (viewStudent === 'all') return marks
    return marks.filter((m) => m.studentId === viewStudent)
  }, [marks, viewStudent])

  const studentStats = useMemo(() => {
    return students.map((s) => {
      const sm = marks.filter((m) => m.studentId === s.uid)
      const avg = calcAvgPercentage(sm)
      return { ...s, avg, status: getPerformanceStatus(avg), count: sm.length }
    })
  }, [students, marks])

  return (
    <div className="flex flex-col gap-6 animate-slide-up">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="page-title">Marks Management</h1>
          <p className="text-sm text-secondary mt-1">Add and manage subject-wise marks for students.</p>
        </div>
        <button onClick={openNew} className="btn-primary shrink-0">+ Add Marks</button>
      </div>

      {success && <Alert type="success" message={success} onDismiss={() => setSuccess('')} />}
      {error && <Alert type="error" message={error} />}

      {/* Student overview */}
      {studentStats.length > 0 && (
        <div>
          <h2 className="section-title mb-3">Student Overview</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {studentStats.map((s) => (
              <button
                key={s.uid}
                onClick={() => setViewStudent(viewStudent === s.uid ? 'all' : s.uid)}
                className={`card text-left transition-all hover:border-brand-500 ${viewStudent === s.uid ? 'border-brand-500 bg-brand-500/5' : ''}`}
              >
                <p className="font-display font-semibold text-primary text-sm">{s.name}</p>
                <div className="flex items-center gap-2 mt-2">
                  <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
                    <div className="h-full bg-brand-500 rounded-full" style={{ width: `${s.avg}%` }} />
                  </div>
                  <span className="font-mono text-xs text-muted">{s.avg}%</span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`badge text-xs ${s.status.bg} ${s.status.color}`}>{s.status.label}</span>
                  <span className="text-xs text-muted">{s.count} entries</span>
                </div>
              </button>
            ))}
          </div>
          {viewStudent !== 'all' && (
            <button onClick={() => setViewStudent('all')} className="mt-2 text-xs text-brand-500 hover:text-brand-400 font-semibold">
              Clear filter — show all
            </button>
          )}
        </div>
      )}

      {/* Marks table */}
      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : filteredMarks.length === 0 ? (
        <EmptyState
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>}
          title="No marks entries"
          description="Add marks for students to track their performance."
          action={<button onClick={openNew} className="btn-primary">Add Marks</button>}
        />
      ) : (
        <div className="card p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-default">
                {['Student', 'Subject', 'Score', 'Percentage', 'Date', 'Actions'].map((h) => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-display font-semibold text-muted uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredMarks.map((m, i) => {
                const pct = Math.round((m.marks / m.maxMarks) * 100)
                const status = getPerformanceStatus(pct)
                return (
                  <tr key={m.id} className={`border-b border-default last:border-0 ${i % 2 === 0 ? '' : 'bg-secondary/20'}`}>
                    <td className="px-5 py-3 font-display font-medium text-primary">{m.studentName}</td>
                    <td className="px-5 py-3 text-secondary">{m.subject}</td>
                    <td className="px-5 py-3 font-mono text-primary">{m.marks}/{m.maxMarks}</td>
                    <td className="px-5 py-3">
                      <span className={`badge ${status.bg} ${status.color}`}>{pct}%</span>
                    </td>
                    <td className="px-5 py-3 text-muted">{formatDate(m.createdAt)}</td>
                    <td className="px-5 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(m)} className="btn-secondary text-xs px-2 py-1">Edit</button>
                        <button onClick={() => handleDelete(m.id)} className="btn-danger text-xs px-2 py-1">Del</button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Marks' : 'Add Marks'}>
        <div className="flex flex-col gap-4">
          {err && <Alert type="error" message={err} onDismiss={() => setErr('')} />}
          {!editing && (
            <div>
              <label className="label">Student</label>
              <select className="input-field" value={form.studentId} onChange={handleStudentChange}>
                <option value="">Select a student</option>
                {students.map((s) => <option key={s.uid} value={s.uid}>{s.name}</option>)}
              </select>
            </div>
          )}
          <div>
            <label className="label">Subject</label>
            <select className="input-field" value={form.subject} onChange={set('subject')}>
              {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Marks Obtained</label>
              <input type="number" className="input-field" placeholder="e.g. 85" min="0" value={form.marks} onChange={set('marks')} />
            </div>
            <div>
              <label className="label">Maximum Marks</label>
              <input type="number" className="input-field" placeholder="e.g. 100" min="1" value={form.maxMarks} onChange={set('maxMarks')} />
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <button onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleSubmit} disabled={saving} className="btn-primary flex items-center gap-2">
              {saving && <Spinner size="sm" />}
              {saving ? 'Saving...' : editing ? 'Update' : 'Add Marks'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default TeacherMarksPage
