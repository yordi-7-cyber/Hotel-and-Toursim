import { Request, Response, NextFunction } from 'express';
import { UnauthorizedError, ForbiddenError } from '../shared/errors.js';
import { authService } from '../modules/auth/authService.js';

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    email: string;
    roles: string[];
    permissions: string[];
  };
}

export async function authenticate(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedError('Authentication required');
    }

    const token = authHeader.substring(7);
    const decoded = authService.verifyToken(token);

    // Load full user data with permissions
    const user = await authService.getUserById(decoded.userId);
    if (!user) {
      throw new UnauthorizedError('User not found');
    }

    if (user.accountStatus !== 'active') {
      throw new UnauthorizedError('Account is not active');
    }

    req.user = {
      userId: user.userId,
      email: user.email,
      roles: user.roles,
      permissions: user.permissions,
    };

    next();
  } catch (error) {
    next(error);
  }
}

export function requireRole(...requiredRoles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'));
    }

    const hasRole = requiredRoles.some((role) => req.user!.roles.includes(role));
    
    if (!hasRole) {
      return next(
        new ForbiddenError(
          `Access denied. Required roles: ${requiredRoles.join(', ')}`
        )
      );
    }

    next();
  };
}

export function requirePermission(...requiredPermissions: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'));
    }

    // Admin bypass
    if (req.user.roles.includes('admin')) {
      return next();
    }

    const hasPermission = requiredPermissions.every((perm) =>
      req.user!.permissions.includes(perm)
    );

    if (!hasPermission) {
      return next(
        new ForbiddenError(
          `Access denied. Required permissions: ${requiredPermissions.join(', ')}`
        )
      );
    }

    next();
  };
}

export function requireVerified(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    return next(new UnauthorizedError('Authentication required'));
  }

  // Load verification status would need to be added to user object
  // For now, check if user has verified_student role
  if (!req.user.roles.includes('verified_student') && !req.user.roles.includes('admin')) {
    return next(
      new ForbiddenError('Access denied. Account verification required.')
    );
  }

  next();
}
