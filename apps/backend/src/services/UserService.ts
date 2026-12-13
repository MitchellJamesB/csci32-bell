import { PrismaClient, BASIC_ROLE_ID } from 'csci32-database'
import type { SignUpInput } from '@/resolvers/types/AuthTypes'
import { hashPassword, signToken, comparePassword } from '@/utils/auth'

export interface UserServiceProps {
  prisma: PrismaClient
}

export class UserService {
  prisma: PrismaClient

  constructor({ prisma }: UserServiceProps) {
    this.prisma = prisma
  }

  findMany() {
    return this.prisma.user.findMany()
  }

  async createUser(params: SignUpInput) {
    const { email, password, name } = params

    // 1) Check if email is already in use
    const existing = await this.prisma.user.findUnique({
      where: { email },
    })

    if (existing) {
      throw new Error('Email already in use')
    }

    // 2) Hash the password
    const passwordHash = await hashPassword(password)

    // 3) Create the new user with the Basic role
    const created = await this.prisma.user.create({
      data: {
        email,
        name: name ?? null,
        passwordHash,
        role: { connect: { role_id: BASIC_ROLE_ID } },
      },
      select: {
        user_id: true,
        email: true,
        name: true,
        role: {
          select: {
            name: true,
            role_permissions: {
              select: {
                permission: {
                  select: { name: true },
                },
              },
            },
          },
        },
      },
    })

    // 4) Generate a JWT with role and permissions
    const token = signToken({
      sub: created.user_id,
      email: created.email,
      name: created.name ?? undefined,
      role: created.role?.name,
      permissions: created.role?.role_permissions.map((p) => p.permission.name) ?? [],
    })

    return { user: created, token }
  }

  async authenticateUser(params: { email: string; password: string }) {
    const { email, password } = params

    // 1) Look up user, password hash, role and permissions
    const found = await this.prisma.user.findUnique({
      where: { email },
      select: {
        user_id: true,
        email: true,
        name: true,
        passwordHash: true,
        role: {
          select: {
            name: true,
            role_permissions: {
              select: {
                permission: {
                  select: { name: true },
                },
              },
            },
          },
        },
      },
    })

    // Prevent user enumeration — use a generic error
    if (!found || !found.passwordHash) {
      throw new Error('Invalid email or password')
    }

    // 2) Compare provided password to stored hash
    const ok = await comparePassword(password, found.passwordHash)

    if (!ok) {
      throw new Error('Invalid email or password')
    }

    // 3) Create a token with role and permissions
    const token = signToken({
      sub: found.user_id,
      email: found.email,
      name: found.name ?? undefined,
      role: found.role?.name,
      permissions: found.role?.role_permissions.map((p) => p.permission.name) ?? [],
    })

    // 4) Return safe user shape (omit passwordHash)
    const { passwordHash, ...user } = found as any

    return { user, token }
  }
}
