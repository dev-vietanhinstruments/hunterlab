import Link from 'next/link'
import { adminDb } from '@/lib/admin-db'
import { productPath } from '@/lib/paths'
import { PageHeader, Notice, btnPrimary } from '@/components/admin/ui'
import DuplicateButton from './DuplicateButton'

export default async function ProductsPage() {
	const c = adminDb()
	const [p, k] = await Promise.all([
		c.from('products').select('id,name,image,category_id,published,sort_order').order('sort_order').order('id'),
		c.from('categories').select('id,name').order('sort_order'),
	])
	if (p.error || k.error) return <Notice type='error'>{(p.error || k.error).message}</Notice>
	const catName = Object.fromEntries(k.data.map((x) => [x.id, x.name]))

	return (
		<div className='pb-10'>
			<PageHeader title='Sản phẩm' desc={`${p.data.length} sản phẩm`} action={<Link href='/admin/products/new' className={btnPrimary}>Thêm sản phẩm</Link>} />
			<div className='overflow-x-auto rounded-lg border border-slate-200 bg-white'>
				<table className='w-full text-left text-sm'>
					<thead className='border-b border-slate-200 bg-slate-50 text-slate-600'>
						<tr>
							<th className='px-4 py-2 font-medium'>Sản phẩm</th>
							<th className='px-4 py-2 font-medium'>Danh mục</th>
							<th className='px-4 py-2 font-medium'>Trạng thái</th>
							<th className='px-4 py-2' />
						</tr>
					</thead>
					<tbody className='divide-y divide-slate-100'>
						{p.data.map((r) => (
							<tr key={r.id} className='hover:bg-slate-50'>
								<td className='px-4 py-2'>
									<Link href={`/admin/products/${r.id}`} className='flex items-center gap-3'>
										<span className='flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded bg-slate-100'>
											{/* eslint-disable-next-line @next/next/no-img-element */}
											{r.image && <img src={r.image} alt='' className='max-h-full max-w-full object-contain' />}
										</span>
										<span className='font-medium text-slate-900'>{r.name}</span>
									</Link>
								</td>
								<td className='px-4 py-2 text-slate-600'>{catName[r.category_id] || '—'}</td>
								<td className='px-4 py-2'>
									<span className={`rounded-full px-2 py-0.5 text-xs ${r.published ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>
										{r.published ? 'Đã đăng' : 'Bản nháp'}
									</span>
								</td>
								<td className='whitespace-nowrap px-4 py-2 text-right'>
									<a href={productPath(r)} target='_blank' rel='noreferrer' className='mr-3 text-slate-500 underline'>Xem</a>
									<DuplicateButton id={r.id} />
									<Link href={`/admin/products/${r.id}`} className='text-primary underline'>Sửa</Link>
								</td>
							</tr>
						))}
					</tbody>
				</table>
				{!p.data.length && <p className='p-6 text-center text-sm text-slate-500'>Chưa có sản phẩm nào.</p>}
			</div>
		</div>
	)
}
