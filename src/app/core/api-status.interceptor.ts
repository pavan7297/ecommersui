import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, tap, throwError } from 'rxjs';
import { ServerStatusService } from './server-status.service';

/**
 * Updates the global server-status ribbon based on real API traffic.
 * 4xx responses (validation, auth, missing items) mean the server is reachable,
 * so they are intentionally ignored.
 */
export const apiStatusInterceptor: HttpInterceptorFn = (request, next) => {
  const serverStatus = inject(ServerStatusService);

  return next(request).pipe(
    tap(() => serverStatus.markSuccess()),
    catchError((error: unknown) => {
      serverStatus.markFailure(error);
      return throwError(() => error);
    }),
  );
};
