/**
 * Límites de texto del formulario de contacto.
 *
 * Los comparten el formulario, que no deja escribir de más, y `/api/contact`,
 * que los vuelve a comprobar al recibir el mensaje.
 */

/** Cantidad máxima de caracteres que acepta cada campo. */
export const CONTACT_MAX_LENGTH = { name: 100, email: 160, message: 2000 } as const;
