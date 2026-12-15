import Link from 'next/link'
import { adminDb } from '@/lib/admin-db'
import { PageHeader, Notice } from '@/components/admin/ui'

const ORDER = ['about', 'privacy', 'terms', 'support']
const NOTE = {
	about: 'Để trống nội dung = giữ bố cục hiện tại (ảnh, video, câu chuyện HunterLab). Điền nội dung = thay phần giữa trang.',
	privacy: 'Trang /privacy. Chỉ hiện liên kết ở chân trang khi trạng thái là Đã đăng.',
	terms: 'Trang /terms. Chỉ hiện liên kết ở chân trang khi trạng thái là Đã đăng.',
	support: 'Ba thẻ Tư vấn / Bảo trì, bảo hành / Liên hệ hiện ở cuối nhiều trang.',
}

export default async function PagesAdmin() {
	const { data, error } = await adminDb().from('pages').select('slug,title,published,updated_at')
	if (error) return <Notice type='error'>{error.message}</Notice>
	const rows = ORDER.map((s) => data.find((r) => r.slug === s)).filter(Boolean)
	return (
		<div className='pb-10'>
			<PageHeader title='Trang tĩnh' desc='Các trang cố định của web. Bốn trang này có sẵn, bạn chỉ cần sửa nội dung.' />
			<div className='overflow-x-auto rounded-lg border border-slate-200 bg-white'>
				<table className='w-full text-left text-sm'>
					<thead className='border-b border-slate-200 bg-slate-50 text-slate-600'>
						<tr>
							<th className='px-4 py-2 font-medium'>Trang</th>
							<th className='px-4 py-2 font-medium'>Ghi chú</th>
							<th className='px-4 py-2 font-medium'>Trạng thái</th>
							<th className='px-4 py-2' />
						</tr>
					</thead>
					<tbody className='divide-y divide-slate-100'>
						{rows.map((r) => (
							<tr key={r.slug} className='hover:bg-slate-50'>
								<td className='px-4 py-2 font-medium text-slate-900'>{r.title}</td>
								<td className='px-4 py-2 text-slate-600 max-w-md'>{NOTE[r.slug]}</td>
								<td className='px-4 py-2'>
									<span className={`rounded-full px-2 py-0.5 text-xs ${r.published ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}>
										{r.published ? 'Đã đăng' : 'Bản nháp'}
									</span>
								</td>
								<td className='px-4 py-2 text-right'><Link href={`/admin/pages/${r.slug}`} className='text-primary underline'>Sửa</Link></td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	)
}
