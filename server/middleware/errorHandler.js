import mongoose from 'mongoose'
import AppError from '../utils/AppError.js'

export default function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error)
  }

  let statusCode = error.statusCode || 500
  let message = error.message || 'An unexpected error occurred.'
  let details = error.details

  if (error instanceof mongoose.Error.CastError) {
    statusCode = 400
    message = 'A request value is invalid.'
  } else if (error instanceof mongoose.Error.ValidationError) {
    statusCode = 400
    message = 'Please check the submitted data.'
    details = Object.values(error.errors).map(({ path, message: issueMessage }) => ({
      path,
      message: issueMessage,
    }))
  } else if (error.code === 11000) {
    statusCode = 409
    message = 'A record with these values already exists.'
  }

  if (!(error instanceof AppError) && statusCode >= 500) {
    console.error(error)
    message = 'An unexpected error occurred.'
  }

  return res.status(statusCode).json({
    success: false,
    error: {
      message,
      ...(details ? { details } : {}),
    },
  })
}
