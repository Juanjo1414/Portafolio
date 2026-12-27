/**
 * Servicio principal de conversación del asistente IA (`ChatService`).
 *
 * Orquesta validación Zod, rate limit por IP, tope diario global, generación
 * del prompt de sistema a partir del contenido validado y streaming del modelo
 * inyectado (`ChatModel`). No conoce Next.js ni el SDK de Anthropic.
 */

import type { PortfolioContent } from '../content/types';
import { ChatQuotaExceededError, type ChatModel } from './chat-model';
import { buildKnowledgeBase } from './knowledge-base';
import type { RateLimiter } from '@/core/rate-limit/rate-limiter';
import { buildSystemPrompt } from './system-prompt';
import { ChatRequestSchema } from './validation';

/** Tope seguro de tokens de salida por respuesta para controlar costos y latencia. */
export const DEFAULT_MAX_OUTPUT_TOKENS = 400;

/** Códigos de error controlados emitidos por `ChatService`. */
export type ChatErrorCode =
  'VALIDATION_ERROR' | 'RATE_LIMITED' | 'DAILY_LIMIT_REACHED' | 'MODEL_ERROR';

/** Error tipado del servicio de chat para traducir limpiamente a respuestas HTTP. */
export class ChatServiceError extends Error {
  /** Código de categoría del error. */
  public readonly code: ChatErrorCode;
  /** Segundos de espera sugeridos cuando el error es por límite de tasa. */
  public readonly retryAfterSeconds?: number;

  /**
   * Construye un error tipado de `ChatService`.
   *
   * @param code               Código semántico del error.
   * @param message            Mensaje legible seguro para mostrar al visitante.
   * @param retryAfterSeconds  Segundos sugeridos antes de reintentar (opcional).
   * @param options            Error original en `cause`, solo para el registro del servidor.
   */
  public constructor(
    code: ChatErrorCode,
    message: string,
    retryAfterSeconds?: number,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = 'ChatServiceError';
    this.code = code;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

/**
 * Espera el primer fragmento antes de entregar el flujo.
 *
 * Los generadores no hacen nada hasta que se recorren: sin esta espera, una
 * clave inválida o una caída del proveedor aparecería cuando la API ya
 * respondió `200`.
 *
 * @param source  Flujo que devuelve el modelo.
 * @returns El mismo flujo, con la seguridad de que el modelo empezó a responder.
 */
async function startStream(source: AsyncIterable<string>): Promise<AsyncIterable<string>> {
  const iterator = source[Symbol.asyncIterator]();
  const first = await iterator.next();
  if (first.done) {
    throw new Error('El modelo terminó sin generar texto.');
  }

  return (async function* () {
    try {
      yield first.value;
      while (true) {
        const next = await iterator.next();
        if (next.done) return;
        yield next.value;
      }
    } finally {
      // Libera la conexión con el proveedor aunque quien lee se detenga a la mitad.
      await iterator.return?.();
    }
  })();
}

/**
 * Error para cuando ya no se pueden responder más preguntas en el día.
 *
 * @param retryAfterSeconds  Segundos hasta poder reintentar; una hora si no se sabe.
 * @param cause              Error original, si lo hubo.
 * @returns Error listo para lanzar.
 */
function dailyLimitReached(retryAfterSeconds = 3600, cause?: unknown): ChatServiceError {
  return new ChatServiceError(
    'DAILY_LIMIT_REACHED',
    'El asistente alcanzó su límite diario de consultas. Puedes ver la Hoja de vida o escribirle a Juan directamente.',
    retryAfterSeconds,
    { cause },
  );
}

/** Dependencias inyectadas en `ChatService`. */
export interface ChatServiceDependencies {
  /** Proveedor de modelo en streaming. */
  model: ChatModel;
  /** Limitador de tasa por dirección IP. */
  ipLimiter: RateLimiter;
  /** Limitador global diario para acotar costos. */
  dailyLimiter: RateLimiter;
  /** Contenido oficial validado del portafolio. */
  content: PortfolioContent;
  /** Límite máximo de tokens generados por respuesta (por defecto 400). */
  maxTokens?: number;
}

/**
 * Servicio puro que procesa preguntas al asistente con todas las protecciones.
 */
export class ChatService {
  private readonly model: ChatModel;
  private readonly ipLimiter: RateLimiter;
  private readonly dailyLimiter: RateLimiter;
  private readonly systemPrompt: string;
  private readonly maxTokens: number;

  /**
   * Crea una nueva instancia memorizando el system prompt derivado de `content`.
   *
   * @param deps  Implementaciones concretas de modelo, limitadores y contenido.
   */
  public constructor(deps: ChatServiceDependencies) {
    this.model = deps.model;
    this.ipLimiter = deps.ipLimiter;
    this.dailyLimiter = deps.dailyLimiter;
    this.maxTokens = deps.maxTokens ?? DEFAULT_MAX_OUTPUT_TOKENS;
    const knowledgeBase = buildKnowledgeBase(deps.content);
    this.systemPrompt = buildSystemPrompt(knowledgeBase);
  }

  /**
   * Valida la petición, verifica los límites y devuelve el flujo de texto del modelo.
   *
   * @param rawInput  Cuerpo JSON sin validar proveniente de la petición HTTP.
   * @param clientIp  Identificador de cliente (IP) para rate limiting.
   * @param dayKey    Clave de fecha UTC (`AAAA-MM-DD`) para el tope diario global.
   * @param signal    Señal opcional para cancelar la generación.
   * @returns Flujo asíncrono de fragmentos de texto generados por el modelo.
   * @throws {ChatServiceError} Si la entrada es inválida, se agotó una cuota o el modelo falla.
   */
  public async handleMessage(
    rawInput: unknown,
    clientIp: string,
    dayKey: string = new Date().toISOString().slice(0, 10),
    signal?: AbortSignal,
  ): Promise<AsyncIterable<string>> {
    const parsed = ChatRequestSchema.safeParse(rawInput);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message ?? 'Solicitud inválida.';
      throw new ChatServiceError('VALIDATION_ERROR', firstIssue);
    }

    const ipCheck = await this.ipLimiter.limit(`ip:${clientIp}`);
    if (!ipCheck.allowed) {
      throw new ChatServiceError(
        'RATE_LIMITED',
        'Has enviado varios mensajes seguidos. Espera unos segundos antes de volver a preguntar.',
        ipCheck.retryAfterSeconds ?? 60,
      );
    }

    const dailyCheck = await this.dailyLimiter.limit(`daily:${dayKey}`);
    if (!dailyCheck.allowed) {
      throw dailyLimitReached(dailyCheck.retryAfterSeconds);
    }

    try {
      return await startStream(
        this.model.stream({
          system: this.systemPrompt,
          messages: parsed.data.messages,
          maxTokens: this.maxTokens,
          signal,
        }),
      );
    } catch (cause) {
      if (cause instanceof ChatQuotaExceededError) throw dailyLimitReached(undefined, cause);
      throw new ChatServiceError(
        'MODEL_ERROR',
        'No pude responder en este momento. Intenta de nuevo o visita la sección de Contacto.',
        undefined,
        { cause },
      );
    }
  }
}
