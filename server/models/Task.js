import mongoose from 'mongoose'

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required.'],
      trim: true,
      minlength: 2,
      maxlength: 160,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'A project is required.'],
      index: true,
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      default: 'Medium',
    },
    status: {
      type: String,
      enum: ['Pending', 'In Progress', 'Completed'],
      default: 'Pending',
      index: true,
    },
    startDate: {
      type: Date,
      required: [true, 'Task start date is required.'],
    },
    dueDate: {
      type: Date,
      required: [true, 'Task due date is required.'],
      index: true,
    },
  },
  { timestamps: true },
)

taskSchema.index({ projectId: 1, status: 1 })
taskSchema.index({ priority: 1, dueDate: 1 })
taskSchema.index({ title: 'text', description: 'text' })

export default mongoose.model('Task', taskSchema)
