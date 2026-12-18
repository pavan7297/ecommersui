import { HttpInterceptorFn } from '@angular/common/http';
import { readToken } from './session';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const token = readToken();
  if (!token) {
    return next(request);
  }
  return next(
    request.clone({
      setHeaders: { Authorization: `Bearer ${token}` },
    }),
  );
};
