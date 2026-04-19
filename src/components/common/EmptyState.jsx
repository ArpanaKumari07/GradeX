import React from 'react'

const EmptyState = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
    <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center mb-4 text-muted">
      {icon}
    </div>
    <h3 className="text-base font-display font-semibold text-primary mb-1">{title}</h3>
    {description && <p className="text-sm text-secondary max-w-xs">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
)

export default EmptyState
