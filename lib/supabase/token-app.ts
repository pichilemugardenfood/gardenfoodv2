/**
 * Token de la app móvil: `Authorization: Bearer <token de sesión de Supabase>`.
 *
 * Solo reconoce algo con forma de JWT. El secreto del cron también viaja como
 * Bearer (`/api/v1/admin/audiences/refresh`) y no es una sesión.
 */
export function tokenDeLaApp(autorizacion: string | null | undefined): string | null {
  const token = /^Bearer\s+(\S+)$/i.exec(autorizacion?.trim() ?? "")?.[1];
  return token && /^[\w-]+\.[\w-]+\.[\w-]+$/.test(token) ? token : null;
}
