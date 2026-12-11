import { useCallback, useEffect, useState } from 'react'
import { ArrowRight, CalendarDays, FolderKanban, ListFilter, Plus, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getErrorMessage, projectApi } from '../services/api.js'
import { formatDate } from '../utils/format.js'
import { StatusBadge } from '../components/Badges.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import { EmptyState, ErrorState, Loading } from '../components/Feedback.jsx'
import Modal from '../components/Modal.jsx'
import PageHeading from '../components/PageHeading.jsx'
import Pagination from '../components/Pagination.jsx'
import ProjectForm from '../components/ProjectForm.jsx'
import { useToast } from '../context/useToast.js'

export default function Projects() {
  const [projects, setProjects] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [editor, setEditor] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [saving, setSaving] = useState(false)
  const [busy, setBusy] = useState(false)
  const { notify } = useToast()

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await projectApi.list({ search: search || undefined, status: status || undefined, page, limit: 9 })
      setProjects(result.data)
      setPagination(result.pagination)
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }, [page, search, status])

  useEffect(() => { void Promise.resolve().then(load) }, [load])

  async function save(values) {
    setSaving(true)
    try {
      if (editor?.project) {
        await projectApi.update(editor.project._id, values)
        notify('Project changes saved.')
      } else {
        await projectApi.create(values)
        notify('Project created.')
      }
      setEditor(null)
      setPage(1)
      await load()
    } catch (requestError) {
      notify(getErrorMessage(requestError), 'error')
    } finally {
      setSaving(false)
    }
  }

  async function removeProject() {
    setBusy(true)
    try {
      await projectApi.delete(deleting._id)
      notify('Project and its tasks deleted.')
      setDeleting(null)
      await load()
    } catch (requestError) {
      notify(getErrorMessage(requestError), 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeading eyebrow="YOUR WORKSPACE" title="Projects" description="Plan, track and deliver your team’s best work." actions={<button className="button button-primary" onClick={() => setEditor({ project: null })}><Plus size={17} />New project</button>} />
      <div className="list-toolbar">
        <label className="search-field"><Search size={17} /><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} placeholder="Search projects…" aria-label="Search projects" />{search && <button type="button" onClick={() => setSearch('')} aria-label="Clear search">×</button>}</label>
        <label className="select-filter"><ListFilter size={16} /><select value={status} aria-label="Filter by project status" onChange={(event) => { setStatus(event.target.value); setPage(1) }}><option value="">All statuses</option>{['Planning', 'In Progress', 'On Hold', 'Completed'].map((value) => <option key={value}>{value}</option>)}</select></label>
        <span className="results-count">{pagination?.total ?? 0} projects</span>
      </div>
      {loading ? <Loading label="Loading projects…" /> : error ? <ErrorState message={error} onRetry={load} /> : projects.length ? (
        <div className="project-card-grid">
          {projects.map((project) => (
            <article className="project-card" key={project._id}>
              <div className="project-card-top"><div className="project-card-icon"><FolderKanban size={19} /></div><StatusBadge status={project.status} /></div>
              <Link to={`/projects/${project._id}`} className="project-card-title">{project.name}</Link>
              <p className="project-card-description">{project.description || 'No description added yet.'}</p>
              <div className="project-card-progress"><div className="project-progress-top"><span>Progress</span><strong>{project.progress}%</strong></div><div className="progress-track"><span style={{ width: `${project.progress}%` }} /></div></div>
              <div className="project-card-footer">
                <span><FolderKanban size={14} />{project.taskCount} task{project.taskCount === 1 ? '' : 's'}</span>
                <span><CalendarDays size={14} />{formatDate(project.endDate, { month: 'short', day: 'numeric' })}</span>
                <div className="project-card-open"><Link to={`/projects/${project._id}`} aria-label={`Open ${project.name}`}><ArrowRight size={16} /></Link></div>
              </div>
              <div className="project-card-actions">
                <button onClick={() => setEditor({ project })}>Edit</button><button onClick={() => setDeleting(project)}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      ) : <EmptyState title={search || status ? 'No matching projects' : 'A fresh start.'} description={search || status ? 'Try adjusting your search or filters.' : 'Create a project to give your work a home.'} action={!search && !status && <button className="button button-primary" onClick={() => setEditor({ project: null })}><Plus size={16} />Create your first project</button>} />}
      {!loading && !error && <Pagination pagination={pagination} onPageChange={setPage} />}
      {editor && <Modal title={editor.project ? 'Edit project' : 'New project'} onClose={() => setEditor(null)}><ProjectForm project={editor.project} onSubmit={save} onCancel={() => setEditor(null)} saving={saving} /></Modal>}
      {deleting && <ConfirmDialog title="Delete project?" message={`“${deleting.name}” and all its tasks will be permanently deleted. This cannot be undone.`} busy={busy} onCancel={() => setDeleting(null)} onConfirm={removeProject} />}
    </>
  )
}
