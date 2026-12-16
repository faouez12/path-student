import { headers } from "next/headers";
import { getAuth } from "@/server/auth";
import { ForbiddenError, UnauthorizedError } from "@/server/http/errors";

export type UserRole =
  | "student"
  | "company"
  | "mentor"
  | "university_admin"
  | "admin";

export type AuthenticatedUser = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  preferredLocale: "fr" | "ar" | "en";
  isActive: boolean;
};

export type AuthContext = {
  user: AuthenticatedUser;
  sessionId: string;
};

/**
 * Resolves the current authenticated session from Better Auth, or returns null for visitors.
 */
export async function getOptionalAuth(
  requestHeaders?: Headers
): Promise<AuthContext | null> {
  const hdrs = requestHeaders ?? (await headers());
  const sessionData = await getAuth().api.getSession({ headers: hdrs });
  if (!sessionData) {
    return null;
  }

  const rawUser = sessionData.user as {
    id: string;
    email: string;
    name: string;
    role?: string;
    preferredLocale?: string;
    isActive?: boolean;
  };

  return {
    sessionId: sessionData.session.id,
    user: {
      id: rawUser.id,
      email: rawUser.email,
      name: rawUser.name,
      role: (rawUser.role as UserRole) ?? "student",
      preferredLocale:
        rawUser.preferredLocale === "ar" || rawUser.preferredLocale === "en"
          ? rawUser.preferredLocale
          : "fr",
      isActive: rawUser.isActive ?? true,
    },
  };
}

/**
 * Enforces an active authenticated user session.
 */
export async function requireAuth(requestHeaders?: Headers): Promise<AuthContext> {
  const auth = await getOptionalAuth(requestHeaders);
  if (!auth) {
    throw new UnauthorizedError();
  }
  if (!auth.user.isActive) {
    throw new ForbiddenError("Account is disabled", "ACCOUNT_DISABLED");
  }
  return auth;
}

/**
 * Enforces both authentication and one of the allowed RBAC roles.
 */
export async function requireRole(
  allowedRoles: UserRole[],
  requestHeaders?: Headers
): Promise<AuthContext> {
  const auth = await requireAuth(requestHeaders);
  if (!allowedRoles.includes(auth.user.role)) {
    throw new ForbiddenError(
      `Role '${auth.user.role}' is not permitted for this action`,
      "ROLE_FORBIDDEN"
    );
  }
  return auth;
}
