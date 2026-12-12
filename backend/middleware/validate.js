export default function validate(schema) {
  return function validateRequest(req, _res, next) {
    const result = schema.safeParse(req.body)
    if (!result.success) return next(result.error)
    req.validatedBody = result.data
    return next()
  }
}
