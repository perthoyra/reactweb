import { useEffect, useState } from 'react'
import { fetchArticles, fetchTotalPrice, type Article } from './api/articleApi'
import ArticleList, { type PricesInclVat } from './components/ArticleList'
import OrderList from './components/OrderList'

function App() {
  const [articles, setArticles] = useState<Article[]>([])
  const [pricesInclVat, setPricesInclVat] = useState<PricesInclVat>({})
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Load the articles once; both sections use the same list.
  // Then ask goapi for each article's unit price incl. VAT.
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    fetchArticles(signal)
      .then((loaded) => {
        setArticles(loaded)
        for (const article of loaded) {
          fetchTotalPrice(article.id, 1, signal)
            .then((price) => setPricesInclVat((current) => ({ ...current, [article.id]: price.totalPrice })))
            .catch(() => {
              if (!signal.aborted) setPricesInclVat((current) => ({ ...current, [article.id]: null }))
            })
        }
      })
      .catch((err: unknown) => {
        if (signal.aborted) return
        setError(err instanceof Error ? err.message : String(err))
      })
      .finally(() => {
        if (!signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [])

  return (
    <main>
      <section className="top-section">
        <ArticleList
          articles={articles}
          pricesInclVat={pricesInclVat}
          isLoading={isLoading}
          error={error}
        />
      </section>
      <section className="bottom-section">
        <OrderList articles={articles} />
      </section>
    </main>
  )
}

export default App
