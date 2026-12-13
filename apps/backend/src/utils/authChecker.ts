import fs from 'node:fs'
import type { AuthChecker } from 'type-graphql'
import jwt from 'jsonwebtoken'
import type { JwtPayload as DefaultJwtPayload } from 'jsonwebtoken'
import type { Context } from '@/utils/graphql'
import { PermissionName } from 'csci32-database'

interface JwtPayload extends DefaultJwtPayload {
  sub: string
  email: string
  role?: string
  permissions?: PermissionName[]
}

function readPublicKey(): string {
  return fs.readFileSync(new URL('../../../../packages/jwt/ec_public.pem', import.meta.url), 'utf8')
}

export const customAuthChecker: AuthChecker<Context> = ({ context }, requiredPermissions) => {
  const authHeader = context.request.headers.authorization

  if (!authHeader) {
    return false
  }

  try {
    // Extract the raw JWT from the Authorization header
    const token = authHeader.replace('Bearer ', '')

    const decodedToken = jwt.verify(token, readPublicKey(), {
      algorithms: [(process.env.ALGORITHM ?? 'ES256') as jwt.Algorithm],
      audience: process.env.AUD ?? 'csci32-frontend',
      issuer: process.env.ISS ?? 'csci32-backend',
    })

    // Narrow the type before assuming the payload shape
    const isPayloadObject = typeof decodedToken === 'object'
    const payload = isPayloadObject ? (decodedToken as JwtPayload) : null

    if (!payload) {
      return false
    }

    // If no specific permissions are required,
    // any authenticated user passes
    if (!requiredPermissions.length) {
      return true
    }

    const userPerms = payload.permissions ?? []

    // Check that the user has all required permissions
    return requiredPermissions.every((perm) => userPerms.includes(perm as PermissionName))
  } catch (err) {
    return false
  }
}
