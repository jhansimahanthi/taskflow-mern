import { useCallback, useEffect, useMemo, useState } from 'react'
import { ListFilter, Plus, Search, SlidersHorizontal } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { getErrorMessage, projectApi, taskApi } from '../services/api.js'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import { EmptyState, ErrorState, Loading } from '../components/Feedback.jsx'
import Modal from '../components/Modal.jsx'
import PageHeading from '../components/PageHeading.jsx'
import Pagination from '../components/Pagination.jsx'
import TaskForm from '../components/TaskForm.jsx'
import TaskTable from '../components/TaskTable.jsx'
import { useToast } from '../context/useToast.js'

export default function Tasks() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialStatus = searchParams.get('status') || ''
  const [tasks, setTasks] = useState([])
  const [projects, setProjects] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [projectsError, setProjectsError] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState(initialStatus)
  const [priority, setPriority] = useState('')
  const [projectId, setProjectId] = useState('')
  const [sortOrder, setSortOrder] = useState('asc')
  const [page, setPage] = useState(1)
  const [editor, setEditor] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [saving, setSaving] = useState(false)
  const [busy, setBusy] = useState(false)
  const { notify } = useToast()

  const overdueOnly = searchParams.get('overdue') === 'true'
  const params = useMemo(() => ({
    search: search || undefined,
    status: status || undefined,
    priority: priority || undefined,
    projectId: projectId || undefined,
    overdue: overdueOnly || undefined,
    sortBy: 'dueDate',
    sortOrder,
    page,
    limit: 10,
  }), [overdueOnly, page, priority, projectId, search, sortOrder, status])

  const loadProjects = useCallback(async () => {
    try {
      const result = await projectApi.list({ limit: 100 })
      setProjects(result.data)
      setProjectsError('')
    } catch (requestError) {
      setProjectsError(getErrorMessage(requestError))
    }
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await taskApi.list(params)
      setTasks(result.data)
      setPagination(result.pagination)
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }, [params])

  useEffect(() => { void Promise.resolve().then(loadProjects) }, [loadProjects])
  useEffect(() => { void Promise.resolve().then(load) }, [load])

  function updateFilter(setter, value) {
    setter(value)
    setPage(1)
  }

  function changeStatus(value) {
    setStatus(value)
    setPage(1)
    const next = new URLSearchParams(searchParams)
    if (value) next.set('status', value)
    else next.delete('status')
    setSearchParams(next, { replace: true })
  }

  async function save(values) {
    setSaving(true)
    try {
      if (editor?.task) {
        await taskApi.update(editor.task._id, values)
        notify('Task changes saved.')
      } else {
        await taskApi.create(values)
        notify('Task created.')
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

  async function removeTask() {
    setBusy(true)
    try {
      await taskApi.delete(deleting._id)
      notify('Task deleted.')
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
      <PageHeading eyebrow="YOUR WORKSPACE" title={overdueOnly ? 'Overdue tasks' : 'Tasks'} description="Keep the details clear and the next step moving." actions={<button className="button button-primary" onClick={() => setEditor({ task: null })}><Plus size={17} />New task</button>} />
      {projectsError && <div className="inline-error" role="alert">{projectsError} Task editing and creation may be unavailable until the API is reachable.</div>}
      <div className="list-toolbar task-toolbar">
        <label className="search-field"><Search size={17} /><input value={search} onChange={(event) => updateFilter(setSearch, event.target.value)} placeholder="Search tasks…" aria-label="Search tasks" />{search && <button type="button" onClick={() => setSearch('')} aria-label="Clear search">×</button>}</label>
        <label className="select-filter"><ListFilter size={16} /><select value={status} aria-label="Filter by task status" onChange={(event) => changeStatus(event.target.value)}><option value="">All statuses</option>{['Pending', 'In Progress', 'Completed'].map((value) => <option key={value}>{value}</option>)}</select></label>
        <label className="select-filter priority-filter"><SlidersHorizontal size={16} /><select value={priority} aria-label="Filter by priority" onChange={(event) => updateFilter(setPriority, event.target.value)}><option value="">All priorities</option>{['Low', 'Medium', 'High'].map((value) => <option key={value}>{value}</option>)}</select></label>
        <label className="select-filter project-filter"><select value={projectId} aria-label="Filter by project" onChange={(event) => updateFilter(setProjectId, event.target.value)}><option value="">All projects</option>{projects.map((project) => <option key={project._id} value={project._id}>{project.name}</option>)}</select></label>
        <button className="sort-button" onClick={() => updateFilter(setSortOrder, sortOrder === 'asc' ? 'desc' : 'asc')}>Due date {sortOrder === 'asc' ? '↑' : '↓'}</button>
        {overdueOnly && <button className="filter-reset" onClick={() => { const next = new URLSearchParams(searchParams); next.delete('overdue'); setSearchParams(next); }}>Clear overdue filter</button>}
      </div>
      <section className="panel table-panel">
        <div className="table-panel-heading"><div><h2>All tasks</h2><p>{pagination?.total ?? 0} tasks in your workspace</p></div><span className="table-panel-caption">Sorted by due date</span></div>
        {loading ? <Loading label="Loading tasks…" /> : error ? <ErrorState message={error} onRetry={load} /> : overdueOnly && tasks.length === 0 ? <EmptyState title="You’re all caught up" description="There are no overdue tasks matching these filters." /> : <TaskTable tasks={tasks} onEdit={(task) => setEditor({ task })} onDelete={setDeleting} emptyTitle="No tasks found" emptyDescription={search || status || priority || projectId ? 'Try adjusting the filters or search terms.' : 'Create a task to get started.'} />}
      </section>
      {!loading && !error && !overdueOnly && <Pagination pagination={pagination} onPageChange={setPage} />}
      {editor && <Modal title={editor.task ? 'Edit task' : 'New task'} onClose={() => setEditor(null)} wide><TaskForm task={editor.task} projects={projects} onSubmit={save} onCancel={() => setEditor(null)} saving={saving} /></Modal>}
      {deleting && <ConfirmDialog title="Delete task?" message={`“${deleting.title}” will be permanently deleted. This cannot be undone.`} busy={busy} onCancel={() => setDeleting(null)} onConfirm={removeTask} />}
    </>
  )
}
