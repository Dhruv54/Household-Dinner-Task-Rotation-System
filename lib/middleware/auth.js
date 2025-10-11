import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';

export async function requireAuth(req, res) {
  const session = await getServerSession(req, res, authOptions);

  if (!session) {
    return {
      authorized: false,
      error: 'Unauthorized - Please sign in',
      status: 401,
    };
  }

  return {
    authorized: true,
    session,
  };
}

export async function requireAdmin(req, res) {
  const authResult = await requireAuth(req, res);

  if (!authResult.authorized) {
    return authResult;
  }

  if (authResult.session.user.role !== 'admin') {
    return {
      authorized: false,
      error: 'Forbidden - Admin access required',
      status: 403,
    };
  }

  return authResult;
}

export function withAuth(handler) {
  return async (req, res) => {
    const authResult = await requireAuth(req, res);

    if (!authResult.authorized) {
      return res.status(authResult.status).json({ error: authResult.error });
    }

    req.user = authResult.session.user;
    return handler(req, res);
  };
}

export function withAdmin(handler) {
  return async (req, res) => {
    const authResult = await requireAdmin(req, res);

    if (!authResult.authorized) {
      return res.status(authResult.status).json({ error: authResult.error });
    }

    req.user = authResult.session.user;
    return handler(req, res);
  };
}

// Role-based access control helper
export function hasPermission(user, resource, action) {
  if (user.role === 'admin') {
    return true;
  }

  // Members have read-only access
  if (user.role === 'member' && action === 'read') {
    return true;
  }

  return false;
}

