import React from 'react'

const StatCard = ({ label, value, sub, accent = false }) => (
  <div className={`card flex flex-col gap-1 ${accent ? 'border-brand-500/40 bg-brand-500/5' : ''}`}>
    <p className="label">{label}</p>
    <p className={`text-3xl font-display font-bold ${accent ? 'text-brand-500' : 'text-primary'}`}>{value}</p>
    {sub && <p className="text-xs text-secondary">{sub}</p>}
  </div>
)

export default StatCard
