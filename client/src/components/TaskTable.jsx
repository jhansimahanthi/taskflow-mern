import { Pencil, Trash2 } from 'lucide-react'
import { formatDate, isOverdue } from '../utils/format.js'
import { PriorityBadge, StatusBadge } from './Badges.jsx'
import { EmptyState } from './Feedback.jsx'

export default function TaskTable({ tasks, onEdit, onDelete, emptyTitle = 'No tasks yet', emptyDescription = 'Create a task to keep work moving.' }) {
  if (!tasks.length) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />
  }

  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead><tr><th>Task</th><th>Project</th><th>Priority</th><th>Status</th><th>Due date</th><th><span className="sr-only">Actions</span></th></tr></thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task._id}>
              <td><div className="task-cell"><span className={`task-check${task.status === 'Completed' ? ' task-check-done' : ''}`}>{task.status === 'Completed' ? '✓' : ''}</span><div><strong>{task.title}</strong>{task.description && <small>{task.description}</small>}</div></div></td>
              <td><span className="project-cell"><i className="project-dot dot-violet" />{task.projectId?.name || 'Project'}</span></td>
              <td><PriorityBadge priority={task.priority} /></td>
              <td><StatusBadge status={task.status} /></td>
              <td><span className={isOverdue(task) ? 'date-overdue' : 'date-text'}>{formatDate(task.dueDate, { month: 'short', day: 'numeric' })}{isOverdue(task) && <small>Overdue</small>}</span></td>
              <td>
                <div className="row-actions">
                  <button className="icon-button" aria-label={`Edit ${task.title}`} onClick={() => onEdit(task)}><Pencil size={15} /></button>
                  <button className="icon-button danger-hover" aria-label={`Delete ${task.title}`} onClick={() => onDelete(task)}><Trash2 size={15} /></button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
