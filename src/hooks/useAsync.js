import { useState, useCallback } from 'react'

export const useAsync = (asyncFn) => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const execute = useCallback(
    async (...args) => {
      try {
        setLoading(true)
        setError(null)
        const result = await asyncFn(...args)
        return result
      } catch (err) {
        setError(err.message || 'An error occurred')
        throw err
      } finally {
        setLoading(false)
      }
    },
    [asyncFn]
  )

  return { loading, error, execute }
}
