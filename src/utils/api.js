export function getApiErrorMessage(error) {
  const data = error?.response?.data;

  if (!data) return 'Request failed. Please try again.';
  if (typeof data === 'string') return data;
  if (data.message && typeof data.message === 'string') return data.message;

  if (data.errors && typeof data.errors === 'object') {
    const firstKey = Object.keys(data.errors)[0];
    if (firstKey) return data.errors[firstKey];
  }

  return 'Something went wrong. Please try again.';
}
