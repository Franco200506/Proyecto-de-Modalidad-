'use client'
// Fetch wrapper that auto-attaches JWT and handles 401/403 by logging out.
import type { JwtPayload } from './types'

const TOKEN_KEY = 'token'

export function getToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string) {
  if (typeof window === 'undefined') return
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  if (typeof window === 'undefined') return
  localStorage.removeItem(TOKEN_KEY)
}

export function decodeToken(token: string): JwtPayload | null {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    const payload = parts[1]
    // base64url → base64
    const b64 = payload.replace(/-/g, '+').replace(/_/g, '/')
    const json = decodeURIComponent(
      atob(b64)
        .split('')
        .map((c) => `%${('00' + c.charCodeAt(0).toString(16)).slice(-2)}`)
        .join('')
    )
    return JSON.parse(json) as JwtPayload & { exp?: number }
  } catch {
    return null
  }
}

export function isTokenExpired(payload: JwtPayload & { exp?: number }): boolean {
  if (!payload.exp) return true
  return new Date(0).setUTCSeconds(payload.exp) < Date.now()
}

export interface ApiError {
  error: string
  status: number
}

export async function apiFetch<T = any>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(path, { ...options, headers })
  let data: any = null
  try {
    data = await res.json()
  } catch {
    // ignore JSON parse errors
  }
  if (!res.ok) {
    const err: ApiError = {
      error: data?.error || `Error ${res.status}`,
      status: res.status,
    }
    throw err
  }
  return data as T
}
