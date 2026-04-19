import React from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'

const Layout = () => (
  <div className="flex min-h-screen bg-primary">
    <Sidebar />
    <main className="flex-1 overflow-auto">
      <div className="max-w-5xl mx-auto px-6 py-8 animate-fade-in">
        <Outlet />
      </div>
    </main>
  </div>
)

export default Layout
