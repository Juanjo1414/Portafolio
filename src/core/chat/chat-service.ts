/**
 * Servicio principal de conversación del asistente IA (`ChatService`).
 *
 * Orquesta validación Zod, rate limit por IP, tope diario global, generación
 * del prompt de sistema a partir del contenido validado y streaming del modelo
 * inyectado (`ChatModel`). No conoce Next.js ni el SDK de Anthropic.
 */

import type { PortfolioContent } from '../content/types';
import type { ChatModel } from './chat-model';
import { buildKnowledgeBase } from './knowledge-base';
import type { RateLimiter } from './rate-limiter';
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
   */
  public constructor(code: ChatErrorCode, message: string, retryAfterSeconds?: number) {
    super(message);
    this.name = 'ChatServiceError';
    this.code = code;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

/** Dependencias inyectadas en `ChatService`. */
export interface ChatServiceDependencies {
  /** Proveedor de modelo en streaming (Anthropic o Fake). */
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
   * @returns Flujo asíncrono de fragmentos de texto generados por el modelo.
   */
  public async handleMessage(
    rawInput: unknown,
    clientIp: string,
    dayKey: string = new Date().toISOString().slice(0, 10),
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
      throw new ChatServiceError(
        'DAILY_LIMIT_REACHED',
        'El asistente alcanzó su límite diario de consultas. Puedes ver la Hoja de vida o escribirle a Juan directamente.',
        dailyCheck.retryAfterSeconds ?? 3600,
      );
    }

    try {
      return this.model.stream({
        system: this.systemPrompt,
        messages: parsed.data.messages,
        maxTokens: this.maxTokens,
      });
    } catch {
      throw new ChatServiceError(
        'MODEL_ERROR',
        'No pude responder en este momento. Intenta de nuevo o visita la sección de Contacto.',
      );
    }
  }
}
