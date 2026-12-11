import { useState } from 'react'
import { toDateInput } from '../utils/format.js'

export default function TaskForm({ task, projects, projectId, onSubmit, onCancel, saving }) {
  const today = new Date().toISOString().slice(0, 10)
  const [values, setValues] = useState({
    title: task?.title || '',
    description: task?.description || '',
    projectId: projectId || task?.projectId?._id || task?.projectId || projects[0]?._id || '',
    priority: task?.priority || 'Medium',
    status: task?.status || 'Pending',
    startDate: toDateInput(task?.startDate) || today,
    dueDate: toDateInput(task?.dueDate) || '',
  })
  const [error, setError] = useState('')
  const availableProjects = projectId ? projects.filter((project) => project._id === projectId) : projects

  function update(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function submit(event) {
    event.preventDefault()
    if (!values.projectId) {
      setError('Create a project before adding a task.')
      return
    }
    if (values.startDate > values.dueDate) {
      setError('The due date must be on or after the start date.')
      return
    }
    setError('')
    await onSubmit(values)
  }

  return (
    <form className="form-stack" onSubmit={submit}>
      <label className="field">
        <span>Task title <b>*</b></span>
        <input autoFocus required minLength={2} maxLength={160} name="title" value={values.title} onChange={update} placeholder="What needs to get done?" />
      </label>
      <label className="field">
        <span>Description</span>
        <textarea name="description" rows={3} maxLength={2000} value={values.description} onChange={update} placeholder="Add a few details…" />
      </label>
      <label className="field">
        <span>Project <b>*</b></span>
        <select required name="projectId" value={values.projectId} onChange={update} disabled={Boolean(projectId)}>
          <option value="" disabled>Select a project</option>
          {availableProjects.map((project) => <option value={project._id} key={project._id}>{project.name}</option>)}
        </select>
      </label>
      <div className="form-row">
        <label className="field"><span>Priority</span><select name="priority" value={values.priority} onChange={update}>{['Low', 'Medium', 'High'].map((priority) => <option key={priority}>{priority}</option>)}</select></label>
        <label className="field"><span>Status</span><select name="status" value={values.status} onChange={update}>{['Pending', 'In Progress', 'Completed'].map((status) => <option key={status}>{status}</option>)}</select></label>
      </div>
      <div className="form-row">
        <label className="field"><span>Start date <b>*</b></span><input type="date" required name="startDate" value={values.startDate} onChange={update} /></label>
        <label className="field"><span>Due date <b>*</b></span><input type="date" required name="dueDate" value={values.dueDate} onChange={update} /></label>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions">
        <button type="button" className="button button-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="button button-primary" disabled={saving || projects.length === 0}>{saving ? 'Saving…' : task ? 'Save changes' : 'Create task'}</button>
      </div>
      {projects.length === 0 && <p className="form-hint">You’ll need a project before creating tasks.</p>}
    </form>
  )
}
