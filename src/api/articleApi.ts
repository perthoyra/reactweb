/** An article in the catalog, as returned by goapi's GET /articles. */
export interface Article {
  id: string
  name: string
  price: number
}

/** Price for an article × quantity, as returned by goapi's POST /calculate-total-price. */
export interface TotalPrice {
  priceExclVat: number
  vat: number
  totalPrice: number
}

/** Base URL of goapi. Defaults to the Vite dev proxy (/api → http://localhost:8080). */
export const API_BASE_URL = import.meta.env.VITE_API_URL ?? '/api'

/**
 * Builds an Error for a non-2xx response: goapi's message from its
 * {"error": "..."} body if there is one, otherwise `<request> failed with status <code>`.
 */
export async function responseError(response: Response, request: string): Promise<Error> {
  const body = (await response.json().catch(() => null)) as { error?: string } | null
  return new Error(body?.error ?? `${request} failed with status ${response.status}`)
}

/** Fetches all articles from GET /articles. Throws if the response is not 2xx. */
export async function fetchArticles(signal?: AbortSignal): Promise<Article[]> {
  const response = await fetch(`${API_BASE_URL}/articles`, { signal })
  if (!response.ok) {
    throw new Error(`GET /articles failed with status ${response.status}`)
  }
  return (await response.json()) as Article[]
}

/**
 * Calculates the price of quantity × article, with VAT, via POST /calculate-total-price.
 * Throws with goapi's error message ({"error": "..."}) if the response is not 2xx.
 */
export async function fetchTotalPrice(
  articleId: string,
  quantity: number,
  signal?: AbortSignal,
): Promise<TotalPrice> {
  const response = await fetch(`${API_BASE_URL}/calculate-total-price`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ articleId, quantity }),
    signal,
  })
  if (!response.ok) throw await responseError(response, 'POST /calculate-total-price')
  return (await response.json()) as TotalPrice
}
