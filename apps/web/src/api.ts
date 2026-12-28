const KEY = 'levelup.token'

export const session = {
  get token(): string | null {
    return localStorage.getItem(KEY)
  },
  set token(value: string | null) {
    if (value) localStorage.setItem(KEY, value)
    else localStorage.removeItem(KEY)
  },
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message)
  }
}

export async function api<T>(
  method: string,
  url: string,
  body?: unknown,
  token = session.token,
): Promise<T> {
  const headers: Record<string, string> = {}
  if (token) headers.authorization = `Bearer ${token}`
  if (body !== undefined) headers['content-type'] = 'application/json'
  let response: Response
  try {
    response = await fetch(`/api${url}`, { method, headers, body: JSON.stringify(body) })
  } catch {
    throw new ApiError(0, 'Pas de réseau. Réessaie dans un instant.')
  }
  const data = (await response.json().catch(() => null)) as { message?: unknown } | null
  if (!response.ok) {
    const message = typeof data?.message === 'string' ? data.message : 'Quelque chose a coincé.'
    throw new ApiError(response.status, message)
  }
  return data as T
}
