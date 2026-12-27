export function createErrorHandler({ logErrors = true } = {}) {
  return function errorHandler(err, _req, res, next) {
    if (res.headersSent) {
      return next(err);
    }

    if (err?.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Invalid JSON payload' });
    }

    if (err?.type === 'entity.too.large') {
      return res.status(413).json({ error: 'Payload too large' });
    }

    const status = Number.isInteger(err?.status) && err.status >= 400 && err.status < 600
      ? err.status
      : 500;

    if (status >= 500) {
      if (logErrors) {
        console.error(err);
      }
      return res.status(500).json({ error: 'Internal server error' });
    }

    const body = { error: err.message || 'Request failed' };
    if (err.details) {
      body.details = err.details;
    }

    return res.status(status).json(body);
  };
}

export const errorHandler = createErrorHandler();
