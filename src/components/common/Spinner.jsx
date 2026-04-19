import React from 'react'

const Spinner = ({ size = 'md', className = '' }) => {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-10 h-10' }
  return (
    <div className={`${sizes[size]} ${className} animate-spin rounded-full border-2 border-brand-500/20 border-t-brand-500`} />
  )
}

export const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen bg-primary">
    <div className="flex flex-col items-center gap-4">
      <Spinner size="lg" />
      <p className="text-sm text-secondary font-display">Loading...</p>
    </div>
  </div>
)

export default Spinner
