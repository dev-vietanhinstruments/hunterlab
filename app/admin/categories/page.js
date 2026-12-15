import Link from 'next/link'
import { adminDb } from '@/lib/admin-db'
import { PageHeader, Notice, btnPrimary } from '@/components/admin/ui'

export default async function CategoriesPage() {
	const c = adminDb()
	const [k, p] = await Promise.all([
		c.from('categories').select('*').order('sort_order').order('id'),
		c.from('products').select('id,category_id'),
	])
	if (k.error || p.error) return <Notice type='error'>{(k.error || p.error).message}</Notice>
	const counts = {}
	p.data.forEach((x) => (counts[x.category_id] = (counts[x.category_id] || 0) + 1))

	return (
		<div className='pb-10'>
			<PageHeader title='Danh mục' desc='Các nhóm sản phẩm hiện thành từng mục trên trang Sản phẩm.' action={<Link href='/admin/categories/new' className={btnPrimary}>Thêm danh mục</Link>} />
			<div className='overflow-x-auto rounded-lg border border-slate-200 bg-white'>
				<table className='w-full text-left text-sm'>
					<thead className='border-b border-slate-200 bg-slate-50 text-slate-600'>
						<tr>
							<th className='px-4 py-2 font-medium'>Tên</th>
							<th className='px-4 py-2 font-medium'>Mã đường dẫn</th>
							<th className='px-4 py-2 font-medium'>Số sản phẩm</th>
							<th className='px-4 py-2' />
						</tr>
					</thead>
					<tbody className='divide-y divide-slate-100'>
						{k.data.map((r) => (
							<tr key={r.id} className='hover:bg-slate-50'>
								<td className='px-4 py-2 font-medium text-slate-900'>{r.name}</td>
								<td className='px-4 py-2 text-slate-600'>{r.tag}</td>
								<td className='px-4 py-2 text-slate-600'>{counts[r.id] || 0}</td>
								<td className='px-4 py-2 text-right'><Link href={`/admin/categories/${r.id}`} className='text-primary underline'>Sửa</Link></td>
							</tr>
						))}
					</tbody>
				</table>
				{!k.data.length && <p className='p-6 text-center text-sm text-slate-500'>Chưa có danh mục nào.</p>}
			</div>
		</div>
	)
}
