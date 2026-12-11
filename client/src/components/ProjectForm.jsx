import { useState } from 'react'
import { toDateInput } from '../utils/format.js'

export default function ProjectForm({ project, onSubmit, onCancel, saving }) {
  const [values, setValues] = useState({
    name: project?.name || '',
    description: project?.description || '',
    startDate: toDateInput(project?.startDate) || new Date().toISOString().slice(0, 10),
    endDate: toDateInput(project?.endDate) || '',
    status: project?.status || 'Planning',
  })
  const [error, setError] = useState('')

  function update(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function submit(event) {
    event.preventDefault()
    if (values.startDate > values.endDate) {
      setError('The end date must be on or after the start date.')
      return
    }
    setError('')
    await onSubmit(values)
  }

  return (
    <form className="form-stack" onSubmit={submit}>
      <label className="field">
        <span>Project name <b>*</b></span>
        <input autoFocus required minLength={2} maxLength={100} name="name" value={values.name} onChange={update} placeholder="e.g. Website redesign" />
      </label>
      <label className="field">
        <span>Description</span>
        <textarea name="description" rows={3} maxLength={1000} value={values.description} onChange={update} placeholder="What are you working toward?" />
      </label>
      <div className="form-row">
        <label className="field"><span>Start date <b>*</b></span><input type="date" required name="startDate" value={values.startDate} onChange={update} /></label>
        <label className="field"><span>End date <b>*</b></span><input type="date" required name="endDate" value={values.endDate} onChange={update} /></label>
      </div>
      <label className="field">
        <span>Status</span>
        <select name="status" value={values.status} onChange={update}>
          {['Planning', 'In Progress', 'On Hold', 'Completed'].map((status) => <option key={status}>{status}</option>)}
        </select>
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions">
        <button type="button" className="button button-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="button button-primary" disabled={saving}>{saving ? 'Saving…' : project ? 'Save changes' : 'Create project'}</button>
      </div>
    </form>
  )
}
