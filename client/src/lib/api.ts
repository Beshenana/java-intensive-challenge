
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000'

export type ApiFieldError = {
  field: string
  message: string
}

export type ApiResponse<T> = {
  success: boolean
  message?: string
  data?: T
  errors?: ApiFieldError[]
}

export class ApiError extends Error {
  status: number
  errors?: ApiFieldError[]

  constructor(
    message: string,
    status: number,
    errors?: ApiFieldError[],
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<ApiResponse<T>> {
  const headers = new Headers(options.headers)

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  })

  const payload = (await response.json().catch(() => null)) as
    | ApiResponse<T>
    | null

  if (!response.ok || !payload?.success) {
    throw new ApiError(
      payload?.message ?? 'Something went wrong. Please try again.',
      response.status,
      payload?.errors,
    )
  }

  return payload
}
