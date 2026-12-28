import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { db } from '../../database/connection.js';
import { env } from '../../config/env.js';
import { UnauthorizedError, ForbiddenError, ConflictError, NotFoundError } from '../../shared/errors.js';

export interface RegisterInput {
  email: string;
  password: string;
  displayName: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthUser {
  userId: string;
  email: string;
  displayName: string;
  accountStatus: string;
  verificationStatus: string;
  roles: string[];
  permissions: string[];
}

export interface AuthTokens {
  accessToken: string;
  user: Omit<AuthUser, 'permissions'>;
}

export class AuthService {
  async register(input: RegisterInput): Promise<AuthTokens> {
    // Check if user exists
    const existingUser = await db
      .selectFrom('users')
      .select('user_id')
      .where('email', '=', input.email.toLowerCase())
      .executeTakeFirst();

    if (existingUser) {
      throw new ConflictError('Email already registered');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(input.password, 10);

    // Create user
    const user = await db
      .insertInto('users')
      .values({
        email: input.email.toLowerCase(),
        password_hash: passwordHash,
        display_name: input.displayName,
        account_status: 'active',
        verification_status: 'pending',
      })
      .returningAll()
      .executeTakeFirstOrThrow();

    // Assign default student role
    const studentRole = await db
      .selectFrom('roles')
      .select('role_id')
      .where('role_name', '=', 'student')
      .executeTakeFirst();

    if (studentRole) {
      await db
        .insertInto('user_roles')
        .values({
          user_id: user.user_id,
          role_id: studentRole.role_id,
          assigned_by: user.user_id, // Self-assigned for registration
        })
        .execute();
    }

    // Load full user data
    const authUser = await this.getUserById(user.user_id);
    if (!authUser) {
      throw new Error('Failed to load user after registration');
    }

    return this.generateTokens(authUser);
  }

  async login(input: LoginInput): Promise<AuthTokens> {
    // Find user
    const user = await db
      .selectFrom('users')
      .selectAll()
      .where('email', '=', input.email.toLowerCase())
      .executeTakeFirst();

    if (!user) {
      throw new UnauthorizedError('Invalid credentials');
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(input.password, user.password_hash);
    if (!isValidPassword) {
      throw new UnauthorizedError('Invalid credentials');
    }

    // Check account status
    if (user.account_status === 'suspended' || user.account_status === 'deactivated') {
      throw new UnauthorizedError('Account is not active');
    }
    if (user.verification_status !== 'verified') {
      throw new ForbiddenError('Your account is awaiting administrator verification.');
    }

    // Update last login
    await db
      .updateTable('users')
      .set({ last_login_at: new Date() })
      .where('user_id', '=', user.user_id)
      .execute();

    // Load full user data
    const authUser = await this.getUserById(user.user_id);
    if (!authUser) {
      throw new Error('Failed to load user data');
    }

    return this.generateTokens(authUser);
  }

  async getUserById(userId: string): Promise<AuthUser | null> {
    const user = await db
      .selectFrom('users')
      .select([
        'user_id',
        'email',
        'display_name',
        'account_status',
        'verification_status',
      ])
      .where('user_id', '=', userId)
      .executeTakeFirst();

    if (!user) {
      return null;
    }

    // Get roles
    const roles = await db
      .selectFrom('user_roles')
      .innerJoin('roles', 'roles.role_id', 'user_roles.role_id')
      .select('roles.role_name')
      .where('user_roles.user_id', '=', userId)
      .execute();

    // Get permissions
    const permissions = await db
      .selectFrom('user_roles')
      .innerJoin('role_permissions', 'role_permissions.role_id', 'user_roles.role_id')
      .innerJoin('permissions', 'permissions.permission_id', 'role_permissions.permission_id')
      .select('permissions.permission_key')
      .where('user_roles.user_id', '=', userId)
      .execute();

    return {
      userId: user.user_id,
      email: user.email,
      displayName: user.display_name,
      accountStatus: user.account_status,
      verificationStatus: user.verification_status,
      roles: roles.map((r) => r.role_name),
      permissions: [...new Set(permissions.map((p) => p.permission_key))],
    };
  }

  async getPendingVerifications() {
    return db
      .selectFrom('users as user')
      .innerJoin('user_roles as userRole', 'userRole.user_id', 'user.user_id')
      .innerJoin('roles as role', 'role.role_id', 'userRole.role_id')
      .select([
        'user.user_id as userId',
        'user.email',
        'user.display_name as displayName',
        'user.verification_status as verificationStatus',
        'user.created_at as registeredAt',
      ])
      .where('role.role_name', '=', 'student')
      .where('user.verification_status', '!=', 'verified')
      .orderBy('user.created_at', 'asc')
      .execute();
  }

  async approveVerification(userId: string, adminId: string): Promise<AuthUser> {
    await db.transaction().execute(async (transaction) => {
      const user = await transaction
        .selectFrom('users')
        .select(['user_id', 'account_status', 'verification_status'])
        .where('user_id', '=', userId)
        .forUpdate()
        .executeTakeFirst();

      if (!user) throw new NotFoundError('Student not found');
      if (user.verification_status === 'verified') throw new ConflictError('Student is already verified');
      if (user.account_status === 'suspended' || user.account_status === 'deactivated') {
        throw new ConflictError('Suspended or deactivated accounts cannot be verified');
      }

      const verifiedRole = await transaction
        .selectFrom('roles')
        .select('role_id')
        .where('role_name', '=', 'verified_student')
        .executeTakeFirst();

      if (!verifiedRole) throw new Error('Verified student role has not been seeded');

      await transaction
        .insertInto('user_roles')
        .values({
          user_id: userId,
          role_id: verifiedRole.role_id,
          assigned_by: adminId,
        })
        .onConflict((conflict) => conflict.columns(['user_id', 'role_id']).doNothing())
        .execute();

      await transaction
        .updateTable('users')
        .set({
          account_status: 'active',
          verification_status: 'verified',
          updated_at: new Date(),
        })
        .where('user_id', '=', userId)
        .execute();
    });

    const user = await this.getUserById(userId);
    if (!user) throw new NotFoundError('Student not found');
    return user;
  }

  private generateTokens(user: AuthUser): AuthTokens {
    const payload = {
      userId: user.userId,
      email: user.email,
      roles: user.roles,
    };

    const accessToken = jwt.sign(payload, env.jwtSecret, {
      expiresIn: '7d',
    });

    return {
      accessToken,
      user: {
        userId: user.userId,
        email: user.email,
        displayName: user.displayName,
        accountStatus: user.accountStatus,
        verificationStatus: user.verificationStatus,
        roles: user.roles,
      },
    };
  }

  verifyToken(token: string): { userId: string; email: string; roles: string[] } {
    try {
      return jwt.verify(token, env.jwtSecret) as {
        userId: string;
        email: string;
        roles: string[];
      };
    } catch (error) {
      throw new UnauthorizedError('Invalid or expired token');
    }
  }
}

export const authService = new AuthService();
