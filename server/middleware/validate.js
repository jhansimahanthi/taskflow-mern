import AppError from '../utils/AppError.js'

export default function validate(schema) {
  return function validateRequest(req, res, next) {
    const result = schema.safeParse({
      body: req.body || {},
      params: req.params,
      query: req.query,
    })

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      }))
      return next(new AppError('Please check the request and try again.', 400, details))
    }

    req.validated = result.data
    return next()
  }
}
