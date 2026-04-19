import { useState, useEffect, useCallback } from 'react'
import { getDoubtsByStudent, getAllDoubts } from '../services/doubtService'

export const useDoubts = (role, userId) => {
  const [doubts, setDoubts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetch = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data =
        role === 'teacher' ? await getAllDoubts() : await getDoubtsByStudent(userId)
      setDoubts(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [role, userId])

  useEffect(() => {
    if (userId) fetch()
  }, [fetch, userId])

  return { doubts, loading, error, refetch: fetch }
}
