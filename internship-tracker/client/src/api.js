export const STATUSES = ['Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];

export async function api(path = '', method = 'GET', body) {
  const res = await fetch(`/api/applications${path}`, {
    method,
    headers: body && { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok || data === null) throw new Error(data?.error || 'Cannot reach the server');
  return data;
}
