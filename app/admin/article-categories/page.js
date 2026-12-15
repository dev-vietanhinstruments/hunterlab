import Link from 'next/link'
import { adminDb } from '@/lib/admin-db'
import { PageHeader, Notice, btnPrimary } from '@/components/admin/ui'

export default async function Page() {
	const c = adminDb()
	const [k, a] = await Promise.all([
		c.from('article_categories').select('*').order('sort_order').order('id'),
		c.from('articles').select('id,category_id'),
	])
	if (k.error || a.error) return <Notice type='error'>{(k.error || a.error).message}</Notice>
	const counts = {}
	a.data.forEach((x) => (counts[x.category_id] = (counts[x.category_id] || 0) + 1))
	return (
		<div className='pb-10'>
			<PageHeader title='Danh mục bài viết' desc='Nhóm các bài viết (ví dụ: Tin tức, Kiến thức đo màu). Mỗi danh mục có trang riêng /blog/category/<mã>.' action={<Link href='/admin/article-categories/new' className={btnPrimary}>Thêm danh mục</Link>} />
			<div className='overflow-x-auto rounded-lg border border-slate-200 bg-white'>
				<table className='w-full text-left text-sm'>
					<thead className='border-b border-slate-200 bg-slate-50 text-slate-600'>
						<tr>
							<th className='px-4 py-2 font-medium'>Tên</th>
							<th className='px-4 py-2 font-medium'>Mã đường dẫn</th>
							<th className='px-4 py-2 font-medium'>Số bài viết</th>
							<th className='px-4 py-2' />
						</tr>
					</thead>
					<tbody className='divide-y divide-slate-100'>
						{k.data.map((r) => (
							<tr key={r.id} className='hover:bg-slate-50'>
								<td className='px-4 py-2 font-medium text-slate-900'>{r.name}</td>
								<td className='px-4 py-2 text-slate-600'>{r.tag}</td>
								<td className='px-4 py-2 text-slate-600'>{counts[r.id] || 0}</td>
								<td className='px-4 py-2 text-right'><Link href={`/admin/article-categories/${r.id}`} className='text-primary underline'>Sửa</Link></td>
							</tr>
						))}
					</tbody>
				</table>
				{!k.data.length && <p className='p-6 text-center text-sm text-slate-500'>Chưa có danh mục nào.</p>}
			</div>
		</div>
	)
}
