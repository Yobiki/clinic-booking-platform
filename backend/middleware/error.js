export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` })
}

export function errorHandler(err, _req, res, _next) {
  console.error(err)

  if (err?.code === 11000) {
    return res.status(409).json({ message: 'A record with the same unique value already exists', fields: err.keyValue })
  }

  if (err?.name === 'ValidationError') {
    return res.status(400).json({
      message: 'Validation failed',
      errors: Object.values(err.errors).map(e => e.message)
    })
  }

  res.status(err.status || 500).json({
    message: err.message || 'Internal server error'
  })
}
