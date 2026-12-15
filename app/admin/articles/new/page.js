import { adminDb } from '@/lib/admin-db'
import { normArticle } from '@/lib/admin-forms'
import { PageHeader } from '@/components/admin/ui'
import ArticleForm from '@/components/admin/ArticleForm'

export default async function New() {
	const c = adminDb()
	const [k, p, i] = await Promise.all([
		c.from('article_categories').select('id,name').order('sort_order'),
		c.from('products').select('id,name').order('sort_order'),
		c.from('industries').select('id,name').order('sort_order'),
	])
	return (
		<div>
			<PageHeader title='Thêm bài viết' desc='Bài mới luôn là Bản nháp cho tới khi bạn chọn Đã đăng.' />
			<ArticleForm initial={normArticle({})} categories={k.data || []} products={p.data || []} industries={i.data || []} />
		</div>
	)
}
