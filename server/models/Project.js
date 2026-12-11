import mongoose from 'mongoose'

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Project name is required.'],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    startDate: {
      type: Date,
      required: [true, 'Project start date is required.'],
    },
    endDate: {
      type: Date,
      required: [true, 'Project end date is required.'],
    },
    status: {
      type: String,
      enum: ['Planning', 'In Progress', 'Completed', 'On Hold'],
      default: 'Planning',
    },
  },
  { timestamps: true },
)

projectSchema.index({ name: 1 })
projectSchema.index({ status: 1, endDate: 1 })

export default mongoose.model('Project', projectSchema)
