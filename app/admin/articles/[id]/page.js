import { notFound } from 'next/navigation'
import { adminDb } from '@/lib/admin-db'
import { normArticle } from '@/lib/admin-forms'
import { articlePath } from '@/lib/paths'
import { PageHeader, Notice } from '@/components/admin/ui'
import ArticleForm from '@/components/admin/ArticleForm'

export default async function Edit({ params }) {
	const id = Number(params.id)
	if (!Number.isInteger(id)) notFound()
	const c = adminDb()
	const [a, k, p, i] = await Promise.all([
		c.from('articles').select('*').eq('id', id).maybeSingle(),
		c.from('article_categories').select('id,name').order('sort_order'),
		c.from('products').select('id,name').order('sort_order'),
		c.from('industries').select('id,name').order('sort_order'),
	])
	if (a.error) return <Notice type='error'>{a.error.message}</Notice>
	if (!a.data) notFound()
	return (
		<div>
			<PageHeader title='Sửa bài viết' desc={a.data.title} />
			<ArticleForm key={a.data.updated_at} initial={normArticle(a.data)} categories={k.data || []} products={p.data || []} industries={i.data || []} publicUrl={articlePath({ id: a.data.id, title: a.data.title })} />
		</div>
	)
}
