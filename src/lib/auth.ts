import { createAuthClient } from 'better-auth/react';
import { inferAdditionalFields } from 'better-auth/client/plugins';

export const authClient = createAuthClient({
  baseURL: typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173',
  basePath: '/api/auth',
  plugins: [
    inferAdditionalFields({
      user: {
        role: { type: 'string', required: false, input: false },
        phone: { type: 'string', required: false },
      },
    }),
  ],
});

export const { useSession, signIn, signUp, signOut } = authClient;

/** Traduce los errores de Better Auth a mensajes claros. */
export function authErrorMessage(error: { code?: string; message?: string; status?: number } | null | undefined): string {
  switch (error?.code) {
    case 'INVALID_EMAIL_OR_PASSWORD':
      return 'El email o la contraseña no coinciden.';
    case 'USER_ALREADY_EXISTS':
    case 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL':
      return 'Ya hay una cuenta con ese email. Probá ingresar.';
    case 'PASSWORD_TOO_SHORT':
      return 'La contraseña tiene que tener al menos 8 caracteres.';
    case 'INVALID_EMAIL':
      return 'El email no es válido.';
  }
  if (error?.status === 429) return 'Hiciste muchos intentos seguidos. Esperá un minuto.';
  return error?.message ?? 'No pudimos completar el ingreso. Probá de nuevo.';
}
