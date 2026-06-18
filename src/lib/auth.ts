import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

export const JWT_SECRET = process.env.JWT_SECRET || 'secreto_super_seguro_asistencia_qr_2026'
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h'

export interface JwtPayload {
  id: number
  username: string
  rol: 'admin' | 'guardia'
  nombre_completo: string
}

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10)
}

export function comparePassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash)
}

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN as any })
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JwtPayload
  } catch {
    return null
  }
}

/** Extract Bearer token from Authorization header. Returns null if missing/invalid. */
export function getTokenFromHeaders(req: Request): string | null {
  const auth = req.headers.get('authorization')
  if (!auth) return null
  const parts = auth.split(' ')
  if (parts.length === 2 && parts[0] === 'Bearer') return parts[1]
  return null
}

/** Returns the decoded user payload, or a 401 Response. */
export function requireAuth(req: Request): JwtPayload | { error: Response } {
  const token = getTokenFromHeaders(req)
  if (!token) {
    return {
      error: new Response(JSON.stringify({ error: 'Token requerido' }), {
        status: 401,
        headers: { 'content-type': 'application/json' },
      }),
    }
  }
  const decoded = verifyToken(token)
  if (!decoded) {
    return {
      error: new Response(JSON.stringify({ error: 'Token inválido' }), {
        status: 403,
        headers: { 'content-type': 'application/json' },
      }),
    }
  }
  return decoded
}

/** Returns the decoded user payload if it has the required role, or a 403 Response. */
export function requireRole(req: Request, role: 'admin' | 'guardia'): JwtPayload | { error: Response } {
  const auth = requireAuth(req)
  if ('error' in auth) return auth
  // Admin bypasses all role checks
  if (auth.rol === 'admin') return auth
  if (auth.rol !== role) {
    return {
      error: new Response(
        JSON.stringify({ error: 'Acceso denegado. Rol insuficiente.' }),
        { status: 403, headers: { 'content-type': 'application/json' } }
      ),
    }
  }
  return auth
}
