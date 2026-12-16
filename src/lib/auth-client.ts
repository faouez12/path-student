import { inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import type { getAuth } from "@/server/auth";

export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<ReturnType<typeof getAuth>>()],
});

export const { useSession, signIn, signUp, signOut } = authClient;
