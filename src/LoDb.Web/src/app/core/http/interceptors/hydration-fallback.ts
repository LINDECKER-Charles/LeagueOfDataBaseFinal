import { HttpContextToken } from '@angular/common/http';

/**
 * Marks a request whose answer the server embeds in the page, for the hydrating browser to
 * fall back on when its own request is not answered by the API (`hydrationFallbackInterceptor`).
 * Meant for the personal (`no-store`) answer an indexable page resolves, which the HTTP
 * transfer cache never embeds.
 */
export const HYDRATION_FALLBACK = new HttpContextToken<boolean>(() => false);
