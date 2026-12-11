import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, CalendarDays, Pencil, Plus, Trash2 } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import { ErrorState, Loading } from '../components/Feedback.jsx'
import Modal from '../components/Modal.jsx'
import PageHeading from '../components/PageHeading.jsx'
import ProjectForm from '../components/ProjectForm.jsx'
import { StatusBadge } from '../components/Badges.jsx'
import TaskForm from '../components/TaskForm.jsx'
import TaskTable from '../components/TaskTable.jsx'
import { useToast } from '../context/useToast.js'
import { getErrorMessage, projectApi, taskApi } from '../services/api.js'
import { formatDate } from '../utils/format.js'

export default function ProjectDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { notify } = useToast()
  const [project, setProject] = useState(null)
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tasksError, setTasksError] = useState('')
  const [editor, setEditor] = useState('')
  const [deleting, setDeleting] = useState('')
  const [selectedTask, setSelectedTask] = useState(null)
  const [saving, setSaving] = useState(false)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const currentProject = await projectApi.get(id)
      setProject(currentProject)
      try {
        const result = await taskApi.list({ projectId: id, limit: 100 })
        setTasks(result.data)
        setTasksError('')
      } catch (requestError) {
        setTasksError(getErrorMessage(requestError))
      }
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => { void Promise.resolve().then(load) }, [load])

  async function saveProject(values) {
    setSaving(true)
    try {
      await projectApi.update(id, values)
      notify('Project changes saved.')
      setEditor('')
      await load()
    } catch (requestError) {
      notify(getErrorMessage(requestError), 'error')
    } finally {
      setSaving(false)
    }
  }

  async function saveTask(values) {
    setSaving(true)
    try {
      if (selectedTask) {
        await taskApi.update(selectedTask._id, values)
        notify('Task changes saved.')
      } else {
        await taskApi.create(values)
        notify('Task created.')
      }
      setSelectedTask(null)
      setEditor('')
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
      await projectApi.delete(id)
      notify('Project and its tasks deleted.')
      navigate('/projects')
    } catch (requestError) {
      notify(getErrorMessage(requestError), 'error')
    } finally {
      setBusy(false)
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

  if (loading) return <Loading label="Loading project…" />
  if (error) return <ErrorState message={error} onRetry={load} />
  if (!project) return null

  return (
    <>
      <Link to="/projects" className="back-link"><ArrowLeft size={16} />All projects</Link>
      <PageHeading eyebrow="PROJECT OVERVIEW" title={project.name} description={project.description || 'No description added yet.'} actions={<><button className="button button-secondary" onClick={() => setEditor('project')}><Pencil size={16} />Edit</button><button className="button button-danger-outline" onClick={() => setDeleting('project')}><Trash2 size={16} />Delete</button></>} />
      <section className="project-detail-summary">
        <div className="detail-meta"><span className="detail-meta-label">STATUS</span><StatusBadge status={project.status} /></div>
        <div className="detail-meta"><span className="detail-meta-label">TIMELINE</span><span className="detail-meta-value"><CalendarDays size={15} />{formatDate(project.startDate)} — {formatDate(project.endDate)}</span></div>
        <div className="detail-meta"><span className="detail-meta-label">PROGRESS</span><span className="detail-meta-value">{project.progress}% complete</span><div className="progress-track"><span style={{ width: `${project.progress}%` }} /></div></div>
        <div className="detail-meta"><span className="detail-meta-label">TASKS</span><span className="detail-meta-value">{project.taskCount} total</span></div>
      </section>
      <section className="panel table-panel">
        <div className="table-panel-heading"><div><h2>Project tasks</h2><p>Tasks associated with this project</p></div><button className="button button-primary button-small" onClick={() => { setSelectedTask(null); setEditor('task') }}><Plus size={15} />Add task</button></div>
        {tasksError ? <ErrorState message={tasksError} onRetry={load} /> : <TaskTable tasks={tasks} onEdit={(task) => { setSelectedTask(task); setEditor('task') }} onDelete={setDeleting} emptyTitle="No tasks in this project" emptyDescription="Add a task to start tracking work." />}
      </section>
      {editor === 'project' && <Modal title="Edit project" onClose={() => setEditor('')}><ProjectForm project={project} onSubmit={saveProject} onCancel={() => setEditor('')} saving={saving} /></Modal>}
      {editor === 'task' && <Modal title={selectedTask ? 'Edit task' : 'New task'} onClose={() => setEditor('')} wide><TaskForm task={selectedTask} projects={[project]} projectId={id} onSubmit={saveTask} onCancel={() => setEditor('')} saving={saving} /></Modal>}
      {deleting === 'project' && <ConfirmDialog title="Delete project?" message={`“${project.name}” and its ${project.taskCount} task${project.taskCount === 1 ? '' : 's'} will be permanently deleted.`} busy={busy} onCancel={() => setDeleting('')} onConfirm={removeProject} />}
      {deleting && deleting !== 'project' && <ConfirmDialog title="Delete task?" message={`“${deleting.title}” will be permanently deleted.`} busy={busy} onCancel={() => setDeleting(null)} onConfirm={removeTask} />}
    </>
  )
}
