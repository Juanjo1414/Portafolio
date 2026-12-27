/**
 * Proveedor falso determinista del asistente IA (`FakeChatModel`).
 *
 * Se utiliza en pruebas unitarias, E2E y CI (`CHAT_PROVIDER=fake`) para que
 * ninguna prueba automática gaste créditos de API ni dependa de red externa.
 */

import type { ChatModel, ChatModelStreamInput } from '@/core/chat/chat-model';

/**
 * Normaliza un texto eliminando acentos y convirtiendo a minúsculas.
 *
 * @param text  Texto de entrada.
 * @returns Texto comparable sin diacríticos.
 */
function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Construye una respuesta determinista útil en función de la última pregunta.
 *
 * @param rawQuestion  Último mensaje enviado por el visitante.
 * @returns Respuesta en español con formato sencillo y acción opcional.
 */
function buildFakeReply(rawQuestion: string): string {
  const q = normalize(rawQuestion);

  if (q.includes('google') || q.includes('meta') || q.includes('amazon') || q.includes('salario')) {
    return 'No tengo esa información en el portafolio oficial de Juan. Para confirmar cualquier detalle adicional, te recomiendo escribirle desde la sección de **Contacto** o consultar su **Hoja de vida**.';
  }

  if (q.includes('muestrame ascua') || (q.includes('abre') && q.includes('ascua'))) {
    return 'Claro, con el botón de abajo puedes abrir el proyecto **Ascua** y revisar sus detalles, stack y objetivos. [[OPEN_APP:projects:ascua]]';
  }

  if (q.includes('proyecto')) {
    return 'Juan ha trabajado en proyectos de **IA aplicada, software, datos y automatización**, incluyendo **Ascua**, menús 3D/AR y herramientas agénticas. Puedes explorarlos todos en la app **Proyectos**.';
  }

  if (q.includes('stack') || q.includes('tecnolog') || q.includes('habilidad')) {
    return 'El enfoque de Juan combina **ingeniería de software** (TypeScript, Next.js, Java/Spring Boot, Python), **datos, DevOps, nube e inteligencia artificial aplicada**. Encontrarás el listado completo en **Hoja de vida**.';
  }

  if (
    q.includes('contacto') ||
    q.includes('correo') ||
    q.includes('linkedin') ||
    q.includes('escrib')
  ) {
    return 'Puedes contactar a Juan desde la app **Contacto**, donde tienes su correo directo con botón de copia rápida, enlace `mailto:`, GitHub y LinkedIn. [[OPEN_APP:contact]]';
  }

  if (q.includes('como se construyo') || q.includes('este sitio') || q.includes('juanjoos')) {
    return 'Este portafolio (**JuanjoOS**) está construido con **Next.js 16, React 19, TypeScript estricto, Tailwind CSS v4, Zod y Zustand**, siguiendo arquitectura por capas, contenido separado en JSON y pruebas automatizadas con Vitest y Playwright.';
  }

  if (q.includes('cv') || q.includes('hoja de vida') || q.includes('curriculum')) {
    return 'Puedes ver y descargar el PDF oficial de la hoja de vida desde el botón **Hoja de vida** en la barra inferior o entrando a `/cv`. [[OPEN_APP:resume]]';
  }

  if (
    q.includes('estudia') ||
    q.includes('universidad') ||
    q.includes('eia') ||
    q.includes('formacion')
  ) {
    return 'Juan José cursa **Ingeniería de Sistemas y Computación** en la **Universidad EIA** (7.º semestre, Medellín, Colombia).';
  }

  if (q.includes('area') || q.includes('interesa') || q.includes('enfoque')) {
    return 'Sus áreas de interés son **ingeniería de software, datos, DevOps, nube e inteligencia artificial aplicada**.';
  }

  if (q.includes('receta') || q.includes('pasta') || q.includes('carbonara')) {
    return 'Solo puedo ayudarte con preguntas sobre el **portafolio** de Juan José (proyectos, formación, habilidades o contacto).';
  }

  return 'Soy el asistente del **portafolio** de Juan (**JuanjoOS**). Puedo contarte sobre sus **proyectos**, **habilidades**, **formación** o **formas de contacto**. ¿Qué te gustaría conocer?';
}

/**
 * Implementación falsa de `ChatModel` con streaming simulado por palabras.
 */
export class FakeChatModel implements ChatModel {
  /**
   * Emite una respuesta determinista dividida en pequeños fragmentos.
   *
   * @param input  Historial de mensajes (solo lee el último mensaje del usuario).
   * @returns Flujo asíncrono de fragmentos de texto.
   */
  public stream(input: ChatModelStreamInput): AsyncIterable<string> {
    const lastMessage = input.messages[input.messages.length - 1]?.content ?? '';
    const reply = buildFakeReply(lastMessage);
    const words = reply.split(/(?<=\s)/);

    return (async function* () {
      for (const word of words) {
        yield word;
      }
    })();
  }
}
