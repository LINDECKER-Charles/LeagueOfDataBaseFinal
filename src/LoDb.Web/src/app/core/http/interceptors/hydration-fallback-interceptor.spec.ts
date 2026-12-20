import {
  HttpClient,
  HttpContext,
  HttpErrorResponse,
  HttpStatusCode,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { APP_ID, PLATFORM_ID, TransferState } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { HYDRATION_FALLBACK } from './hydration-fallback';
import { hydrationFallbackInterceptor } from './hydration-fallback-interceptor';

// The server reaches the API on the stack's network, the browser at the site's origin.
const SERVER_API = 'http://api:8080';
const BROWSER_API = 'https://league-of-data-base.com';
const PATH = '/api/trends';
const PARAMS = { champion: 'Ahri', page: 2 };
const EMBEDDED = { rows: [{ id: 7, score: 3, myVote: null }] };
const FRESH = { rows: [{ id: 7, score: 4, myVote: 1 }] };
// The status Search Console's live test shows for an `/api/` request the renderer blocked.
const GOOGLE_RENDERER_BLOCKED = 499;
// The page's transfer state, which the browser reads from `{APP_ID}-state`.
const page = document.createElement('script');

function configure(platform: 'browser' | 'server'): void {
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(withInterceptors([hydrationFallbackInterceptor])),
      provideHttpClientTesting(),
      { provide: PLATFORM_ID, useValue: platform },
    ],
  });
}

function ask(origin: string, isMarked = true): Promise<unknown> {
  const context = new HttpContext().set(HYDRATION_FALLBACK, isMarked);
  const answer$ = TestBed.inject(HttpClient).get(`${origin}${PATH}`, { params: PARAMS, context });
  return firstValueFrom(answer$);
}

function pending(origin: string) {
  return TestBed.inject(HttpTestingController).expectOne(
    (request) => request.url === `${origin}${PATH}`,
  );
}

// The server's render, then the page it wrote, which the browser hydrates.
async function renderOnServer(): Promise<void> {
  configure('server');
  const answer = ask(SERVER_API);
  pending(SERVER_API).flush(EMBEDDED);
  await answer;
  page.id = `${TestBed.inject(APP_ID)}-state`;
  page.type = 'application/json';
  page.textContent = TestBed.inject(TransferState).toJson();
  document.body.append(page);
  TestBed.resetTestingModule();
  configure('browser');
}

function unreached(origin: string): void {
  pending(origin).error(new ProgressEvent('error'));
}

describe('hydrationFallbackInterceptor', () => {
  beforeEach(renderOnServer);

  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
    page.remove();
  });

  it("answers from the browser's own request when it reaches the API", async () => {
    const answer = ask(BROWSER_API);
    pending(BROWSER_API).flush(FRESH);

    expect(await answer).toEqual(FRESH);
  });

  it("falls back once on the server's answer when the API is not reached", async () => {
    const answer = ask(BROWSER_API);
    unreached(BROWSER_API);
    expect(await answer).toEqual(EMBEDDED);

    const again = ask(BROWSER_API);
    unreached(BROWSER_API);
    await expect(again).rejects.toBeInstanceOf(HttpErrorResponse);
  });

  it.each([
    ["Google's renderer, for a request robots.txt forbids", GOOGLE_RENDERER_BLOCKED],
    ['a throttle', HttpStatusCode.TooManyRequests],
    ['a timeout', HttpStatusCode.RequestTimeout],
    ['a failing API', HttpStatusCode.ServiceUnavailable],
  ])("falls back on the server's answer on %s (%s)", async (_cause, status) => {
    const answer = ask(BROWSER_API);
    pending(BROWSER_API).flush(null, { status, statusText: 'Unanswered' });

    expect(await answer).toEqual(EMBEDDED);
  });

  it.each([HttpStatusCode.NotFound, HttpStatusCode.BadRequest, HttpStatusCode.Forbidden])(
    'lets a refusal of the API through: %s',
    async (status) => {
      const answer = ask(BROWSER_API);
      pending(BROWSER_API).flush(null, { status, statusText: 'API' });

      await expect(answer).rejects.toMatchObject({ status });
    },
  );

  it('leaves an unmarked request to the network', async () => {
    const answer = ask(BROWSER_API, false);
    unreached(BROWSER_API);

    await expect(answer).rejects.toMatchObject({ status: 0 });
  });
});
