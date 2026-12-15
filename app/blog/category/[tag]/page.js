import { notFound } from 'next/navigation'
import ArticleList from '@/components/ArticleList'
import { getArticles, getArticleCategories } from '@/lib/articles'

export const revalidate = 3600

export async function generateMetadata({ params }) {
	const cat = (await getArticleCategories()).find((c) => c.tag === params.tag)
	return cat ? { title: cat.name, ...(cat.description ? { description: cat.description } : {}) } : {}
}

export default async function Page({ params }) {
	const [articles, categories] = await Promise.all([getArticles(), getArticleCategories()])
	const cat = categories.find((c) => c.tag === params.tag)
	if (!cat) notFound()
	return (
		<ArticleList
			title={cat.name}
			intro={cat.description}
			articles={articles.filter((a) => a.categoryId === cat.id)}
			categories={categories}
			activeTag={cat.tag}
		/>
	)
}
