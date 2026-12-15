import Link from 'next/link'
import { adminDb } from '@/lib/admin-db'
import { PageHeader, Notice, btnPrimary } from '@/components/admin/ui'

export default async function StandardsPage() {
	const { data, error } = await adminDb().from('standards').select('*').order('sort_order').order('id')
	if (error) return <Notice type='error'>{error.message}</Notice>
	return (
		<div className='pb-10'>
			<PageHeader title='Tiêu chuẩn' desc='Các khối “Đáp ứng các tiêu chuẩn” ở trang chủ.' action={<Link href='/admin/standards/new' className={btnPrimary}>Thêm tiêu chuẩn</Link>} />
			<div className='overflow-x-auto rounded-lg border border-slate-200 bg-white'>
				<table className='w-full text-left text-sm'>
					<thead className='border-b border-slate-200 bg-slate-50 text-slate-600'>
						<tr>
							<th className='px-4 py-2 font-medium'>Tiêu chuẩn</th>
							<th className='px-4 py-2 font-medium'>Mô tả ngắn</th>
							<th className='px-4 py-2 font-medium'>Thứ tự</th>
							<th className='px-4 py-2 font-medium'>Trạng thái</th>
							<th className='px-4 py-2' />
						</tr>
					</thead>
					<tbody className='divide-y divide-slate-100'>
						{data.map((r) => (
							<tr key={r.id} className='hover:bg-slate-50'>
								<td className='px-4 py-2'>
									<div className='flex items-center gap-3'>
										{r.logo ? (
											// eslint-disable-next-line @next/next/no-img-element
											<img src={r.logo} alt='' className='h-10 w-16 rounded bg-slate-50 object-contain' />
										) : (
											<span className='h-10 w-16' />
										)}
										<span className='font-medium text-slate-900'>{r.name}</span>
									</div>
								</td>
								<td className='px-4 py-2 text-slate-600'><span className='line-clamp-2 max-w-md'>{r.description}</span></td>
								<td className='px-4 py-2 text-slate-600'>{r.sort_order}</td>
								<td className='px-4 py-2'>
									<span className={`rounded-full px-2 py-0.5 text-xs ${r.published ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}>
										{r.published ? 'Đã đăng' : 'Bản nháp'}
									</span>
								</td>
								<td className='px-4 py-2 text-right'><Link href={`/admin/standards/${r.id}`} className='text-primary underline'>Sửa</Link></td>
							</tr>
						))}
					</tbody>
				</table>
				{!data.length && <p className='p-6 text-center text-sm text-slate-500'>Chưa có mục nào: web đang dùng danh sách mặc định.</p>}
			</div>
		</div>
	)
}
