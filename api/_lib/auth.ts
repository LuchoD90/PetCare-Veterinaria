import { betterAuth } from 'better-auth';
import { getPool } from './db.js';

export function adminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export const googleEnabled = () => Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

function trustedOrigins(): string[] {
  const origins = ['http://localhost:5173', 'http://localhost:4173'];
  for (const host of [process.env.VERCEL_PROJECT_PRODUCTION_URL, process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL]) {
    if (host) origins.push(`https://${host}`);
  }
  if (process.env.BETTER_AUTH_URL) origins.push(process.env.BETTER_AUTH_URL.replace(/\/$/, ''));
  return origins;
}

let instance: ReturnType<typeof createAuth> | undefined;

function createAuth() {
  return betterAuth({
    appName: 'PetCare',
    database: getPool(),
    basePath: '/api/auth',
    baseURL: process.env.BETTER_AUTH_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    trustedOrigins: trustedOrigins(),
    emailAndPassword: { enabled: true, minPasswordLength: 8, autoSignIn: true },
    socialProviders: googleEnabled()
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
            prompt: 'select_account',
          },
        }
      : {},
    account: { accountLinking: { enabled: true, trustedProviders: ['google'] } },
    user: {
      additionalFields: {
        role: { type: 'string', required: false, defaultValue: 'cliente', input: false },
        phone: { type: 'string', required: false, input: true },
      },
    },
    session: { expiresIn: 60 * 60 * 24 * 14, updateAge: 60 * 60 * 24 },
    rateLimit: { enabled: true, window: 60, max: 30 },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            const role = adminEmails().includes(String(user.email).toLowerCase()) ? 'admin' : 'cliente';
            return { data: { ...user, role } };
          },
        },
      },
    },
  });
}

export function getAuth() {
  instance ??= createAuth();
  return instance;
}

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: string | null;
  phone?: string | null;
};
