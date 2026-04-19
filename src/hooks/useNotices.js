import { useState, useEffect, useCallback } from 'react'
import { getAllNotices } from '../services/noticeService'

export const useNotices = () => {
  const [notices, setNotices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetch = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await getAllNotices()
      setNotices(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetch() }, [fetch])

  return { notices, loading, error, refetch: fetch }
}
