export const formatDate = (timestamp) => {
  if (!timestamp) return '—'
  const date = timestamp?.toDate ? timestamp.toDate() : new Date(timestamp)
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export const formatDateTime = (timestamp) => {
  if (!timestamp) return '—'
  const date = timestamp?.toDate ? timestamp.toDate() : new Date(timestamp)
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export const getPerformanceStatus = (percentage) => {
  if (percentage >= 75) return { label: 'Performing Well', color: 'text-emerald-500', bg: 'bg-emerald-500/10' }
  if (percentage >= 50) return { label: 'Average', color: 'text-amber-500', bg: 'bg-amber-500/10' }
  return { label: 'Needs Improvement', color: 'text-red-500', bg: 'bg-red-500/10' }
}

export const calcAvgPercentage = (marks) => {
  if (!marks || marks.length === 0) return 0
  const total = marks.reduce((sum, m) => sum + (m.marks / m.maxMarks) * 100, 0)
  return Math.round(total / marks.length)
}

export const cn = (...classes) => classes.filter(Boolean).join(' ')

export const SUBJECTS = [
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Computer Science',
  'English',
  'History',
  'Geography',
  'Economics',
  'Other',
]

export const NOTICE_CATEGORIES = ['General', 'Exam', 'Holiday', 'Assignment', 'Event', 'Urgent']
