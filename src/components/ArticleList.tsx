import type { Article } from '../api/articleApi'

const priceFormatter = new Intl.NumberFormat('sv-SE', {
  style: 'currency',
  currency: 'SEK',
})

/**
 * Unit price incl. VAT per article id. A missing id means the price is still
 * being calculated; null means the calculation failed.
 */

export type PricesInclVat = Record<string, number | null>

interface ArticleListProps {
  articles: Article[]
  pricesInclVat: PricesInclVat
  isLoading: boolean
  error: string | null
}

function priceInclVatText(articleId: string, pricesInclVat: PricesInclVat): string {
  if (!(articleId in pricesInclVat)) return 'calculating…'
  const price = pricesInclVat[articleId]
  return price === null ? 'Saknas...' : priceFormatter.format(price)
}

/** Read-only table of all articles with their unit price excl. and incl. VAT. */
function ArticleList({ articles, pricesInclVat, isLoading, error }: ArticleListProps) {
  if (isLoading) return <p>Loading products…</p>
  if (error) return <p role="alert">Could not load products: {error}</p>
  if (articles.length === 0) return <p>No products found.</p>

  return (
    <table className="data-table">
      <thead>
        <tr>
          <th scope="col">Produkt</th>
          <th scope="col" className="amount">
            Pris ex. moms
          </th>
          <th scope="col" className="amount">
            Pris ink. moms
          </th>
        </tr>
      </thead>
      <tbody>
        {articles.map((article) => (
          <tr key={article.id}>
            <td>{article.name}</td>
            <td className="amount">{priceFormatter.format(article.price)}</td>
            <td className="amount">{priceInclVatText(article.id, pricesInclVat)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default ArticleList
