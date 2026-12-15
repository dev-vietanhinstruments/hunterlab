import Link from 'next/link'
import { adminDb } from '@/lib/admin-db'
import { PageHeader, Notice, btnPrimary } from '@/components/admin/ui'

export default async function FaqsPage() {
	const c = adminDb()
	const [{ data, error }, { data: prods }] = await Promise.all([
		c.from('faqs').select('*').order('sort_order').order('id'),
		c.from('products').select('id,name'),
	])
	if (error) return <Notice type='error'>{error.message}</Notice>
	const name = (id) => prods?.find((p) => p.id === id)?.name || '—'
	return (
		<div className='pb-10'>
			<PageHeader title='Câu hỏi thường gặp' desc='Hiện ở trang /faq và (nếu chọn sản phẩm) ở trang sản phẩm đó.' action={<Link href='/admin/faqs/new' className={btnPrimary}>Thêm câu hỏi</Link>} />
			<div className='overflow-x-auto rounded-lg border border-slate-200 bg-white'>
				<table className='w-full text-left text-sm'>
					<thead className='border-b border-slate-200 bg-slate-50 text-slate-600'>
						<tr>
							<th className='px-4 py-2 font-medium'>Câu hỏi</th>
							<th className='px-4 py-2 font-medium'>Sản phẩm</th>
							<th className='px-4 py-2 font-medium'>Thứ tự</th>
							<th className='px-4 py-2 font-medium'>Trạng thái</th>
							<th className='px-4 py-2' />
						</tr>
					</thead>
					<tbody className='divide-y divide-slate-100'>
						{data.map((r) => (
							<tr key={r.id} className='hover:bg-slate-50'>
								<td className='px-4 py-2 font-medium text-slate-900'><span className='line-clamp-2 max-w-md'>{r.question}</span></td>
								<td className='px-4 py-2 text-slate-600'>{r.product_id ? name(r.product_id) : 'Chung'}</td>
								<td className='px-4 py-2 text-slate-600'>{r.sort_order}</td>
								<td className='px-4 py-2'>
									<span className={`rounded-full px-2 py-0.5 text-xs ${r.published ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}>
										{r.published ? 'Đã đăng' : 'Bản nháp'}
									</span>
								</td>
								<td className='px-4 py-2 text-right'><Link href={`/admin/faqs/${r.id}`} className='text-primary underline'>Sửa</Link></td>
							</tr>
						))}
					</tbody>
				</table>
				{!data.length && <p className='p-6 text-center text-sm text-slate-500'>Chưa có câu hỏi nào.</p>}
			</div>
		</div>
	)
}
