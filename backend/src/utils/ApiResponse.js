export function successResponse({ message = 'Success', data = null, meta } = {}) {
  return {
    success: true,
    message,
    data,
    ...(meta ? { meta } : {})
  };
}
