import { isPlatformServer } from '@angular/common';
import {
  type HttpEvent,
  HttpErrorResponse,
  type HttpInterceptorFn,
  type HttpRequest,
  HttpResponse,
  HttpStatusCode,
} from '@angular/common/http';
import { PLATFORM_ID, type StateKey, TransferState, inject, makeStateKey } from '@angular/core';
import { type Observable, catchError, of, tap, throwError } from 'rxjs';
import { HYDRATION_FALLBACK } from './hydration-fallback';

// The server and the browser reach the API at different origins: the key keeps the path
// and the query only.
const ANY_ORIGIN = 'http://origin.invalid';
const KEY_PREFIX = 'lodb.hydration-fallback ';
// The status of a request that never reached the API: blocked, offline or aborted.
const UNREACHED = 0;

function keyOf(request: HttpRequest<unknown>): StateKey<unknown> {
  const url = new URL(request.urlWithParams, ANY_ORIGIN);
  return makeStateKey(`${KEY_PREFIX}${request.method} ${url.pathname}${url.search}`);
}

function embedding(
  answer$: Observable<HttpEvent<unknown>>,
  state: TransferState,
  key: StateKey<unknown>,
): Observable<HttpEvent<unknown>> {
  return answer$.pipe(
    tap((event) => {
      if (event instanceof HttpResponse && event.ok) {
        state.set(key, event.body);
      }
    }),
  );
}

function fallingBack(
  answer$: Observable<HttpEvent<unknown>>,
  embedded: unknown,
  url: string,
): Observable<HttpEvent<unknown>> {
  return answer$.pipe(
    catchError((error: unknown) =>
      error instanceof HttpErrorResponse && error.status === UNREACHED
        ? of(new HttpResponse({ body: embedded, status: HttpStatusCode.Ok, url }))
        : throwError(() => error),
    ),
  );
}

/**
 * Embeds the server's answer to a request marked `HYDRATION_FALLBACK`, and hands it to the
 * hydrating browser once, only when the browser's own request does not reach the API.
 *
 * The browser asks again, with its credentials, for the answers the transfer cache leaves
 * out (`no-store`, personal). A crawler that obeys `Disallow: /api/` never gets one: its
 * render then failed where the server's had succeeded, and turned an indexable page into
 * the error page (`noindex`). A refusal (4xx) or a failing API (5xx) still goes through:
 * only an answer that never came is replaced.
 */
export const hydrationFallbackInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.context.get(HYDRATION_FALLBACK)) {
    return next(request);
  }
  const state = inject(TransferState);
  const key = keyOf(request);
  if (isPlatformServer(inject(PLATFORM_ID))) {
    return embedding(next(request), state, key);
  }
  if (!state.hasKey(key)) {
    return next(request);
  }
  const embedded = state.get(key, null);
  state.remove(key);
  return fallingBack(next(request), embedded, request.urlWithParams);
};
