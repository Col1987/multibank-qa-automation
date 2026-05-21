import { APIRequestContext } from '@playwright/test';

/**
 * Check if a URL resolves successfully (returns a 2xx or 3xx response).
 *
 * Used for:
 *   - Broken link detection (brief scenario 4.2)
 *   - App store smart link verification (brief scenario 3.2)
 *
 * Strategy: try HEAD first (lightweight), fall back to GET if the server
 * is unreliable with HEAD (returns 5xx or 405 Method Not Allowed) or
 * throws an exception. This mirrors real browser behaviour - users click
 * links which use GET, not HEAD.
 *
 * Background: mb.io's /explore/<asset> URLs were observed returning 500
 * for HEAD requests but 200 for GET requests. Without the GET fallback,
 * those links were being reported as broken when they actually work fine
 * in a browser.
 */
export async function checkLinkResolves(
  request: APIRequestContext,
  url: string,
  options: { followRedirects?: boolean; timeout?: number } = {}
): Promise<{ ok: boolean; status: number; finalUrl: string }> {
  const { followRedirects = true, timeout = 15000 } = options;

  // Try HEAD first - lightweight check
  let headResult: { status: number; finalUrl: string } | null = null;
  try {
    const response = await request.head(url, {
      maxRedirects: followRedirects ? 10 : 0,
      timeout,
      failOnStatusCode: false,
    });

    headResult = {
      status: response.status(),
      finalUrl: response.url(),
    };

    // If HEAD succeeded with a 2xx/3xx, we're done
    if (headResult.status >= 200 && headResult.status < 400) {
      return { ok: true, ...headResult };
    }

    // If HEAD returned 4xx (other than method-not-allowed), trust it
    if (headResult.status >= 400 && headResult.status < 500 && headResult.status !== 405) {
      return { ok: false, ...headResult };
    }

    // HEAD returned 5xx or 405 - server might not support HEAD properly.
    // Fall through to GET retry below.
  } catch (error) {
    // HEAD threw an exception - server might not support HEAD at all.
    // Fall through to GET retry below.
  }

  // Retry with GET when HEAD is unreliable
  try {
    const response = await request.get(url, {
      maxRedirects: followRedirects ? 10 : 0,
      timeout,
      failOnStatusCode: false,
    });

    return {
      ok: response.status() >= 200 && response.status() < 400,
      status: response.status(),
      finalUrl: response.url(),
    };
  } catch (err) {
    // Both HEAD and GET failed - link is genuinely unreachable
    return {
      ok: false,
      status: headResult?.status ?? 0,
      finalUrl: headResult?.finalUrl ?? url,
    };
  }
}

/**
 * Filter a list of links to only those worth checking.
 *
 * Excludes:
 *   - Empty hrefs
 *   - Pure anchors (#, #section)
 *   - javascript: URLs
 *   - mailto:, tel:
 */
export function filterCheckableLinks(hrefs: string[]): string[] {
  return hrefs.filter((href) => {
    if (!href) return false;
    if (href === '#') return false;
    if (href.startsWith('#')) return false;
    if (href.startsWith('javascript:')) return false;
    if (href.startsWith('mailto:')) return false;
    if (href.startsWith('tel:')) return false;
    return true;
  });
}

/**
 * Resolve a relative URL against a base URL.
 */
export function resolveUrl(href: string, base: string): string {
  if (href.startsWith('http://') || href.startsWith('https://')) {
    return href;
  }
  if (href.startsWith('//')) {
    return 'https:' + href;
  }
  if (href.startsWith('/')) {
    const baseUrl = new URL(base);
    return `${baseUrl.protocol}//${baseUrl.host}${href}`;
  }
  return new URL(href, base).toString();
}