import { useCallback, useEffect, useState } from 'react'
import { ArrowDownRight, ArrowRight, ArrowUpRight, BriefcaseBusiness, CheckCircle2, CircleDashed, Clock3, Plus, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { dashboardApi, getErrorMessage } from '../services/api.js'
import { formatDate, isOverdue } from '../utils/format.js'
import { StatusBadge } from '../components/Badges.jsx'
import { EmptyState, ErrorState, Loading } from '../components/Feedback.jsx'
import PageHeading from '../components/PageHeading.jsx'

const cards = [
  { key: 'totalProjects', label: 'Total projects', icon: BriefcaseBusiness, tone: 'violet' },
  { key: 'totalTasks', label: 'Total tasks', icon: CircleDashed, tone: 'blue' },
  { key: 'inProgressTasks', label: 'In progress', icon: Clock3, tone: 'amber' },
  { key: 'completedTasks', label: 'Completed', icon: CheckCircle2, tone: 'green' },
]

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setStats(await dashboardApi.stats())
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void Promise.resolve().then(load) }, [load])

  if (loading) return <Loading label="Loading your dashboard…" />
  if (error) return <ErrorState message={error} onRetry={load} />

  const taskTotal = stats.totalTasks || 0
  const taskMix = [
    { label: 'Completed', count: stats.completedTasks, className: 'mix-completed' },
    { label: 'In progress', count: stats.inProgressTasks, className: 'mix-progress' },
    { label: 'Pending', count: stats.pendingTasks, className: 'mix-pending' },
  ]

  return (
    <>
      <PageHeading eyebrow="YOUR DASHBOARD" title="Good to see you" description="Here’s a snapshot of what’s happening across your workspace." actions={<Link className="button button-primary" to="/tasks"><Plus size={17} />Create a task</Link>} />
      <section className="stat-grid" aria-label="Workspace statistics">
        {cards.map(({ key, label, icon: Icon, tone }) => (
          <article className="stat-card" key={key}>
            <div className="stat-top"><span className={`stat-icon icon-${tone}`}><Icon size={18} /></span><span className="stat-period">All time</span></div>
            <div className="stat-number">{stats[key] ?? 0}</div>
            <div className="stat-label">{label}</div>
            <div className="stat-foot"><span className="stat-note">Across your workspace</span><ArrowUpRight size={14} /></div>
          </article>
        ))}
      </section>
      <section className="dashboard-grid">
        <article className="panel progress-panel">
          <div className="panel-heading">
            <div><h2>Task completion</h2><p>See how work is progressing</p></div>
            <span className="panel-menu">This workspace</span>
          </div>
          <div className="completion-content">
            <div className="completion-ring" style={{ '--progress': `${stats.completionRate}%` }}>
              <div><strong>{stats.completionRate}%</strong><span>completed</span></div>
            </div>
            <div className="task-mix">
              {taskMix.map((item) => (
                <div className="mix-row" key={item.label}>
                  <span className={`mix-dot ${item.className}`} />
                  <span className="mix-label">{item.label}</span>
                  <strong>{item.count || 0}</strong>
                  <span className="mix-percent">{taskTotal ? Math.round((item.count / taskTotal) * 100) : 0}%</span>
                </div>
              ))}
              <div className="mix-track">{taskMix.map((item) => <span key={item.label} className={item.className} style={{ width: `${taskTotal ? (item.count / taskTotal) * 100 : 0}%` }} />)}</div>
            </div>
          </div>
          <div className={`overdue-callout${stats.overdueTasks ? ' has-overdue' : ''}`}>
            <span className="overdue-symbol">{stats.overdueTasks ? <ArrowDownRight size={17} /> : <TrendingUp size={17} />}</span>
            <p>{stats.overdueTasks ? <><strong>{stats.overdueTasks} task{stats.overdueTasks === 1 ? '' : 's'} overdue</strong> — take a look at what needs attention.</> : <><strong>All caught up.</strong> No overdue tasks right now.</>}</p>
            {stats.overdueTasks > 0 && <Link to="/tasks?overdue=true" aria-label="View overdue tasks"><ArrowRight size={16} /></Link>}
          </div>
        </article>
        <article className="panel projects-panel">
          <div className="panel-heading">
            <div><h2>Project progress</h2><p>A quick look at active work</p></div>
            <Link className="text-link" to="/projects">View all <ArrowRight size={14} /></Link>
          </div>
          {stats.projectProgress.length ? (
            <div className="project-progress-list">
              {stats.projectProgress.map((project) => (
                <Link to={`/projects/${project._id}`} className="project-progress-item" key={project._id}>
                  <div className="project-progress-top"><div className="project-name-line"><span className="project-dot dot-violet" /><strong>{project.name}</strong></div><span>{project.progress}%</span></div>
                  <div className="progress-track"><span style={{ width: `${project.progress}%` }} /></div>
                  <div className="project-progress-bottom"><span>{project.taskCount} task{project.taskCount === 1 ? '' : 's'}</span><span>Due {formatDate(project.endDate, { month: 'short', day: 'numeric' })}</span></div>
                </Link>
              ))}
            </div>
          ) : <EmptyState title="No projects yet" description="Create your first project to see its progress here." action={<Link to="/projects" className="text-link">Go to projects <ArrowRight size={14} /></Link>} />}
        </article>
      </section>
      <section className="panel recent-panel">
        <div className="panel-heading">
          <div><h2>Recent tasks</h2><p>Latest activity in your workspace</p></div>
          <Link className="text-link" to="/tasks">View all tasks <ArrowRight size={14} /></Link>
        </div>
        {stats.recentTasks.length ? (
          <div className="recent-task-list">
            {stats.recentTasks.map((task) => (
              <div className="recent-task-row" key={task._id}>
                <span className={`task-check${task.status === 'Completed' ? ' task-check-done' : ''}`}>{task.status === 'Completed' ? '✓' : ''}</span>
                <div className="recent-task-name"><strong>{task.title}</strong><small>{task.projectId?.name || 'Unknown project'}</small></div>
                <StatusBadge status={task.status} />
                <span className={isOverdue(task) ? 'date-overdue' : 'date-text'}>{formatDate(task.dueDate, { month: 'short', day: 'numeric' })}</span>
              </div>
            ))}
          </div>
        ) : <EmptyState title="No tasks to show" description="Tasks you create will appear here." action={<Link to="/tasks" className="button button-secondary">Explore tasks</Link>} />}
      </section>
      <div className="dashboard-footnote">Dashboard insights update from your saved projects and tasks.</div>
    </>
  )
}
