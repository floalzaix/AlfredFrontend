import { HttpErrorResponse, HttpInterceptorFn } from "@angular/common/http";
import { catchError, throwError } from "rxjs";
import { ApiError, ValidationError } from "../models/error";

const CONNECTION_TITLE = "Erreur de connexion";
const CONNECTION_DETAIL =
  "Impossible de joindre le serveur. Vérifiez votre connexion " +
  "ou réessayez dans un instant.";
const GENERIC_TITLE = "Erreur";
const GENERIC_DETAIL =
  "Une erreur est survenue. Veuillez réessayer plus tard.";
const UNEXPECTED_TITLE = "Erreur inattendue";
const UNEXPECTED_DETAIL =
  "Une erreur inattendue est survenue. Veuillez réessayer plus tard.";

/**
 * Messages techniques (réseau, fetch, HTTP Angular) à ne jamais
 * afficher tels quels à l’utilisateur.
 */
const TECHNICAL_MESSAGE = /failed to fetch|networkerror|load failed|http failure response|unknown error|err_connection|err_name_not_resolved|err_internet_disconnected|timeout|cors|net::/i;

/**
 * Mappe toute erreur HTTP vers un `ApiError` lisible (FR), sans
 * laisser passer de messages techniques type « Failed to fetch ».
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse)) {
        console.error("Unhandled non-HTTP error:", error);
        return throwError(() => new ApiError(UNEXPECTED_TITLE, UNEXPECTED_DETAIL));
      }

      const body = normalizeBody(error.error);

      const fieldErrors = body["errors"];

      if (
        error.status === 400 &&
        fieldErrors &&
        typeof fieldErrors === "object" &&
        !Array.isArray(fieldErrors)
      ) {
        return throwError(
          () => new ValidationError(fieldErrors as Record<string, string[]>),
        );
      }

      const rawTitle = pickString(body["title"], body["error"]);
      const rawDetail = pickString(
        body["detail"],
        body["message"],
        asBodyString(error.error),
      );

      if (error.status === 0 || isTechnical(rawTitle) || isTechnical(rawDetail)) {
        console.error("Connection / technical error:", error);
        return throwError(
          () => new ApiError(CONNECTION_TITLE, CONNECTION_DETAIL),
        );
      }

      const title = userFacingText(rawTitle) ?? statusTitle(error.status);
      const detail = userFacingText(rawDetail) ?? statusDetail(error.status);

      if (![401, 403, 404, 409, 422, 429, 500, 502, 503, 504].includes(error.status)) {
        console.error("Unhandled HTTP error:", error);
      }

      return throwError(() => new ApiError(title, detail));
    }),
  );
};

function normalizeBody(errorBody: unknown): Record<string, unknown> {
  if (errorBody && typeof errorBody === "object" && !Array.isArray(errorBody)) {
    return errorBody as Record<string, unknown>;
  }
  return {};
}

function asBodyString(errorBody: unknown): string | undefined {
  return typeof errorBody === "string" ? errorBody : undefined;
}

function pickString(...candidates: unknown[]): string | undefined {
  for (const value of candidates) {
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }
  return undefined;
}

function isTechnical(text: string | undefined): boolean {
  return Boolean(text && TECHNICAL_MESSAGE.test(text));
}

function userFacingText(text: string | undefined): string | undefined {
  if (!text || isTechnical(text)) {
    return undefined;
  }
  return text;
}

function statusTitle(status: number): string {
  switch (status) {
    case 401:
      return "Session expirée";
    case 403:
      return "Accès refusé";
    case 404:
      return "Introuvable";
    case 409:
      return "Conflit";
    case 422:
      return "Données invalides";
    case 429:
      return "Trop de tentatives";
    case 500:
    case 502:
    case 503:
    case 504:
      return "Service indisponible";
    default:
      return status >= 500 ? UNEXPECTED_TITLE : GENERIC_TITLE;
  }
}

function statusDetail(status: number): string {
  switch (status) {
    case 401:
      return "Reconnectez-vous pour continuer.";
    case 403:
      return "Vous n’avez pas les droits pour cette action.";
    case 404:
      return "La ressource demandée n’existe pas ou plus.";
    case 409:
      return "Cette action entre en conflit avec l’état actuel.";
    case 422:
      return "Vérifiez les informations saisies.";
    case 429:
      return "Patientez un moment avant de réessayer.";
    case 500:
    case 502:
    case 503:
    case 504:
      return "Le service est temporairement indisponible. Réessayez plus tard.";
    default:
      return status >= 500 ? UNEXPECTED_DETAIL : GENERIC_DETAIL;
  }
}
