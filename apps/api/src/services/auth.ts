import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { account, session, user, verification } from "../db/auth-schema.js";
import { db } from "../db.js";
import { username } from "better-auth/plugins";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "sqlite",
    schema: { user, session, account, verification },
  }),
  trustedOrigins: ["http://localhost:5173", "http://192.168.1.27:5173"],
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    sendResetPassword: async ({ user, url, token }) => {
      // oxlint-disable-next-line no-console
      console.info(`Verification link for ${user.email}: ${url}`);
      // oxlint-disable-next-line no-console
      console.info(`Token: ${token}`);
    },
    onPasswordReset: async ({ user }) =>
      // oxlint-disable-next-line no-console
      console.info(`Password for user ${user.email} has been reset.`),
  },
  plugins: [username()],
  emailVerification: {
    sendOnSignUp: true,
    sendVerificationEmail: async ({ user, url }) =>
      // oxlint-disable-next-line no-console
      console.info(`Verification link for ${user.email}: ${url}`),
  },
});

export type AuthType = {
  user: typeof auth.$Infer.Session.user | null;
  session: typeof auth.$Infer.Session.session | null;
};
