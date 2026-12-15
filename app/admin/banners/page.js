import Link from 'next/link'
import { adminDb } from '@/lib/admin-db'
import { isActive, todayVN } from '@/lib/banners'
import { PageHeader, Notice, btnPrimary } from '@/components/admin/ui'

const PLACE = { home: 'Trang chủ', inner: 'Sản phẩm, Lĩnh vực' }

function status(r, today) {
	if (!r.published) return ['Bản nháp', 'bg-amber-50 text-amber-800']
	if (r.start_date && r.start_date > today) return ['Chưa đến ngày', 'bg-sky-50 text-sky-800']
	if (r.end_date && r.end_date < today) return ['Đã hết hạn', 'bg-slate-100 text-slate-600']
	return isActive({ published: true, start: r.start_date, end: r.end_date }, today)
		? ['Đang hiện', 'bg-emerald-50 text-emerald-800']
		: ['Ẩn', 'bg-slate-100 text-slate-600']
}

export default async function BannersPage() {
	const { data, error } = await adminDb().from('banners').select('*').order('placement', { ascending: false }).order('sort_order').order('id')
	if (error) return <Notice type='error'>{error.message}</Notice>
	const today = todayVN()

	return (
		<div className='pb-10'>
			<PageHeader
				title='Banner'
				desc='Ảnh trượt ở đầu trang. Banner hết hạn tự ẩn, không cần xóa.'
				action={<Link href='/admin/banners/new' className={btnPrimary}>Thêm banner</Link>}
			/>
			{!data.length && (
				<Notice type='info'>Chưa có banner nào: web đang dùng ảnh banner mặc định. Khi bạn thêm banner đầu tiên, web sẽ chỉ hiện các banner trong danh sách này.</Notice>
			)}
			<div className='overflow-x-auto rounded-lg border border-slate-200 bg-white'>
				<table className='w-full text-left text-sm'>
					<thead className='border-b border-slate-200 bg-slate-50 text-slate-600'>
						<tr>
							<th className='px-4 py-2 font-medium'>Banner</th>
							<th className='px-4 py-2 font-medium'>Hiện ở</th>
							<th className='px-4 py-2 font-medium'>Thời gian</th>
							<th className='px-4 py-2 font-medium'>Trạng thái</th>
							<th className='px-4 py-2' />
						</tr>
					</thead>
					<tbody className='divide-y divide-slate-100'>
						{data.map((r) => {
							const [label, cls] = status(r, today)
							return (
								<tr key={r.id} className='hover:bg-slate-50'>
									<td className='px-4 py-2'>
										<div className='flex items-center gap-3'>
											{/* eslint-disable-next-line @next/next/no-img-element */}
											<img src={r.image} alt='' className='h-12 w-24 rounded object-cover bg-slate-50' />
											<span className='font-medium text-slate-900'>{r.title || '(chưa đặt tiêu đề)'}</span>
										</div>
									</td>
									<td className='px-4 py-2 text-slate-600'>{PLACE[r.placement]}</td>
									<td className='px-4 py-2 text-slate-600'>{r.start_date || r.end_date ? `${r.start_date || '…'} → ${r.end_date || '…'}` : 'Luôn hiện'}</td>
									<td className='px-4 py-2'><span className={`rounded-full px-2 py-0.5 text-xs ${cls}`}>{label}</span></td>
									<td className='px-4 py-2 text-right'><Link href={`/admin/banners/${r.id}`} className='text-primary underline'>Sửa</Link></td>
								</tr>
							)
						})}
					</tbody>
				</table>
				{!data.length && <p className='p-6 text-center text-sm text-slate-500'>Chưa có banner nào.</p>}
			</div>
		</div>
	)
}
