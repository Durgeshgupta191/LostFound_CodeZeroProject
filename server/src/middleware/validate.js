export function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      return res.status(400).json({
        message: 'Please check the highlighted fields.',
        errors: result.error.issues.map(({ path, message }) => ({ field: path.join('.'), message })),
      });
    }
    req.validated = result.data;
    return next();
  };
}
