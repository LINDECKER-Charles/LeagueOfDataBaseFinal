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
// The status of a request that never left the browser: blocked, offline or aborted.
const UNREACHED = 0;
// What Google's renderer answers in place of a request `robots.txt` forbids (read in Search
// Console's live test): a status, where every other browser reports no answer at all.
const CLIENT_CLOSED_REQUEST = 499;
// Client errors that say nothing of the page: the request timed out, was throttled, or was
// answered by the renderer itself.
const SILENT_CLIENT_ERRORS: readonly number[] = [
  HttpStatusCode.RequestTimeout,
  HttpStatusCode.TooManyRequests,
  CLIENT_CLOSED_REQUEST,
];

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

// Whether a failure leaves the page as the server rendered it: no answer, a failing API, or
// a client error that is not the API's. The API's own refusal (the page does not exist, or
// not for this reader) is the only failure that speaks of the page.
function isSilent(error: unknown): boolean {
  if (!(error instanceof HttpErrorResponse)) {
    return false;
  }
  return (
    error.status === UNREACHED ||
    error.status >= HttpStatusCode.InternalServerError ||
    SILENT_CLIENT_ERRORS.includes(error.status)
  );
}

function fallingBack(
  answer$: Observable<HttpEvent<unknown>>,
  embedded: unknown,
  url: string,
): Observable<HttpEvent<unknown>> {
  return answer$.pipe(
    catchError((error: unknown) =>
      isSilent(error)
        ? of(new HttpResponse({ body: embedded, status: HttpStatusCode.Ok, url }))
        : throwError(() => error),
    ),
  );
}

/**
 * Embeds the server's answer to a request marked `HYDRATION_FALLBACK`, and hands it to the
 * hydrating browser once, when the browser's own request brings back nothing about the page.
 *
 * The browser asks again, with its credentials, for the answers the transfer cache leaves
 * out (`no-store`, personal). A crawler that obeys `Disallow: /api/` never gets one: its
 * render then failed where the server's had succeeded, and turned an indexable page into
 * the error page (`noindex`). How the failure shows depends on the renderer (no answer for
 * most, a 499 for Google's), so the rule names what still goes through instead: a refusal of
 * the API (4xx), the only answer that changes what the page is. Anything else keeps the page
 * the server has just rendered from the same request.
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
