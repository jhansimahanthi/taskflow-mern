import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  ArrowUpRight,
  BriefcaseBusiness,
  CheckSquare,
  Command,
  LayoutDashboard,
  Menu,
  X,
} from 'lucide-react'

const navigation = [
  { label: 'Overview', to: '/', icon: LayoutDashboard, end: true },
  { label: 'Projects', to: '/projects', icon: BriefcaseBusiness },
  { label: 'Tasks', to: '/tasks', icon: CheckSquare },
]

function getPageTitle(pathname) {
  if (pathname.startsWith('/projects/')) return 'Project details'
  if (pathname.startsWith('/projects')) return 'Projects'
  if (pathname.startsWith('/tasks')) return 'Tasks'
  return 'Overview'
}

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  const title = getPageTitle(location.pathname)

  return (
    <div className="app-shell">
      {sidebarOpen && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />}
      <aside className={`sidebar${sidebarOpen ? ' sidebar-open' : ''}`}>
        <div className="brand-row">
          <div className="brand-icon"><Command size={19} strokeWidth={2.2} /></div>
          <span className="brand-name">taskflow<span>.</span></span>
          <button className="icon-button mobile-close" aria-label="Close navigation" onClick={() => setSidebarOpen(false)}><X size={18} /></button>
        </div>
        <div className="workspace-switcher">
          <span className="workspace-avatar">W</span>
          <span className="workspace-copy"><strong>Workspace</strong><small>Personal space</small></span>
        </div>
        <div className="sidebar-label">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          {navigation.map(({ label, to, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setSidebarOpen(false)} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-label projects-label">YOUR SPACE</div>
        <NavLink to="/projects" className="nav-link sub-nav"><span className="project-dot dot-violet" />All projects<ArrowUpRight size={14} /></NavLink>
        <NavLink to="/tasks?status=In%20Progress" className="nav-link sub-nav"><span className="project-dot dot-amber" />In progress</NavLink>
        <div className="sidebar-spacer" />
        <div className="upgrade-card">
          <div className="upgrade-icon"><ArrowUpRight size={16} /></div>
          <strong>Make progress, together.</strong>
          <p>Keep your projects moving with a clear view of every next step.</p>
        </div>
        <div className="sidebar-footer">
          <div className="user-profile">
            <span className="user-avatar">Y</span>
            <span className="workspace-copy"><strong>You</strong><small>No account required</small></span>
          </div>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setSidebarOpen(true)}><Menu size={20} /></button>
          <div className="breadcrumb"><span>Workspace</span><span className="crumb-slash">/</span><strong>{title}</strong></div>
          <div className="topbar-actions">
            <span className="topbar-avatar">Y</span>
          </div>
        </header>
        <div className="page-content"><Outlet /></div>
      </main>
    </div>
  )
}
