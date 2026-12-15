import ArticleList from '@/components/ArticleList'
import { getArticles, getArticleCategories } from '@/lib/articles'

export const revalidate = 3600
export const metadata = { title: 'Bài viết' }

export default async function Page() {
	const [articles, categories] = await Promise.all([getArticles(), getArticleCategories()])
	return <ArticleList title='Bài viết' articles={articles} categories={categories} />
}
