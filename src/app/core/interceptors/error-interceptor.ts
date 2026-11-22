import { HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { ApiError, ValidationError } from '../models/error';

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
      //
      //   Processing the validation errors
      //
      
      if (error.status === 400) {
        return throwError(() => new ValidationError(error.error.errors));
      }

      //
      //   Processing other known errors
      //
      
      if (error.status === 401 || error.status === 403 || error.status === 409) {
        return throwError(() => new ApiError(
          error.error.title,
          error.error.detail
        ));
      }

      //
      //   Processing the unhandled errors
      //
      
      console.error("Unhandled error:", error);

      return throwError(() => new ApiError());
    })
  );

  return response;
};
