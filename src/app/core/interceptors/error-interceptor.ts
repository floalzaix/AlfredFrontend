import { HttpInterceptorFn } from "@angular/common/http";
import { catchError, throwError } from "rxjs";
import { ApiError, ValidationError } from "../models/error";

/**
 * This interceptor is used to handle errors coming from the backend.
 * It will be used to display errors to the user in a generic way.
 *
 * @param req - The request object.
 * @param next - The next interceptor function.
 * @returns The response object.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const response = next(req).pipe(
    catchError((error) => {
      const body = error?.error ?? {};

      //
      // Processing the validation errors
      //

      if (error.status === 400 && body.errors && typeof body.errors === "object") {
        return throwError(() => new ValidationError(body.errors));
      }

      const title = typeof body.title === "string" ? body.title : undefined;
      const detail =
        typeof body.detail === "string"
          ? body.detail
          : typeof body.message === "string"
            ? body.message
            : error.status === 0
              ? "Impossible de joindre le serveur. Vérifiez que le backend est démarré et que son URL est correcte."
              : undefined;

      //
      // Processing other known errors
      //

      if ([401, 403, 404, 409, 429].includes(error.status) || error.status === 0) {
        return throwError(
          () =>
            new ApiError(
              title ?? (error.status === 0 ? "Erreur de connexion" : "Erreur"),
              detail ?? "Une erreur est survenue.",
            ),
        );
      }

      //
      // Processing the unhandled errors
      //

      console.error("Unhandled error:", error);

      return throwError(
        () =>
          new ApiError(
            title ?? "Erreur inattendue !",
            detail ??
              "Une erreur inattendue est survenue. Veuillez réessayer plus tard.",
          ),
      );
    }),
  );

  return response;
};
