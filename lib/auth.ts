export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api"
).replace(/\/$/, "")

const BACKEND_BASE_URL = API_BASE_URL.replace(/\/api$/i, "")
const TOKEN_STORAGE_KEY = "meetula-auth-token"

export interface AuthenticatedUser {
  id: string
  username: string
  email: string
  first_name: string
  last_name: string
  display_name: string
  avatar: string
  bio: string
  location: string
  website: string
  activity_visibility: "public" | "hidden"
}

interface AuthResponse {
  token: string
  user: AuthenticatedUser
}

export class AuthRequestError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message)
    this.name = "AuthRequestError"
  }
}

export function getAuthToken() {
  return typeof window === "undefined" ? null : window.localStorage.getItem(TOKEN_STORAGE_KEY)
}

export function saveAuthToken(token: string) {
  window.localStorage.setItem(TOKEN_STORAGE_KEY, token)
}

export function clearAuthToken() {
  window.localStorage.removeItem(TOKEN_STORAGE_KEY)
}

export function googleLoginUrl() {
  return `${BACKEND_BASE_URL}/accounts/google/login/?process=login`
}

async function authRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...init.headers,
      },
      cache: "no-store",
    })
  } catch {
    throw new AuthRequestError(`Could not connect to the backend at ${API_BASE_URL}.`)
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null) as Record<string, unknown> | null
    const message = body
      ? Object.entries(body)
        .map(([field, value]) => `${field === "detail" ? "" : `${field}: `}${Array.isArray(value) ? value.join(", ") : String(value)}`)
        .join(" ")
      : ""
    throw new AuthRequestError(message || `Authentication failed (${response.status}).`, response.status)
  }
  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

export async function loginWithEmail(email: string, password: string) {
  return authRequest<AuthResponse>("/auth/login/", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  })
}

export async function signupWithEmail(email: string, password: string) {
  return authRequest<{ detail: string; username: string }>("/auth/signup/", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  })
}

export function exchangeGoogleCode(code: string) {
  return authRequest<AuthResponse>("/auth/google/exchange/", {
    method: "POST",
    body: JSON.stringify({ code }),
  })
}

export async function getCurrentUser(token: string) {
  return authRequest<AuthenticatedUser>("/auth/me/", {
    headers: { Authorization: `Token ${token}` },
  })
}

export async function updateCurrentUsername(username: string) {
  const token = getAuthToken()
  if (!token) throw new AuthRequestError("Sign in to update your username.")
  return authRequest<AuthenticatedUser>("/auth/me/", {
    method: "PATCH",
    headers: { Authorization: `Token ${token}` },
    body: JSON.stringify({ username }),
  })
}

export async function updateCurrentProfile(profile: {
  display_name: string
  avatar: string
  bio: string
  location: string
  website: string
  activity_visibility: "public" | "hidden"
}) {
  const token = getAuthToken()
  if (!token) throw new AuthRequestError("Sign in to update your profile.")
  return authRequest<AuthenticatedUser>("/auth/me/", {
    method: "PATCH",
    headers: { Authorization: `Token ${token}` },
    body: JSON.stringify(profile),
  })
}

export function revokeToken(token: string) {
  return authRequest<void>("/auth/logout/", {
    method: "POST",
    headers: { Authorization: `Token ${token}` },
  })
}
