import { useState, useEffect, useCallback } from 'react'
import { getMarksByStudent, getAllMarks } from '../services/marksService'

export const useMarks = (role, userId) => {
  const [marks, setMarks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetch = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = role === 'teacher' ? await getAllMarks() : await getMarksByStudent(userId)
      setMarks(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [role, userId])

  useEffect(() => { if (userId) fetch() }, [fetch, userId])

  return { marks, loading, error, refetch: fetch }
}
