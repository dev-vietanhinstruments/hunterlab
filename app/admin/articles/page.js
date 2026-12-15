import Link from 'next/link'
import { adminDb } from '@/lib/admin-db'
import { todayVN } from '@/lib/banners'
import { PageHeader, Notice, btnPrimary } from '@/components/admin/ui'

function status(r, today) {
	if (!r.published) return ['Bản nháp', 'bg-amber-50 text-amber-800']
	if (r.published_at > today) return ['Hẹn ngày đăng', 'bg-sky-50 text-sky-800']
	return ['Đã đăng', 'bg-emerald-50 text-emerald-800']
}

export default async function Page() {
	const c = adminDb()
	const [a, k] = await Promise.all([
		c.from('articles').select('id,title,cover,category_id,published,published_at').order('published_at', { ascending: false }).order('id', { ascending: false }),
		c.from('article_categories').select('id,name'),
	])
	if (a.error || k.error) return <Notice type='error'>{(a.error || k.error).message}</Notice>
	const catName = Object.fromEntries(k.data.map((x) => [x.id, x.name]))
	const today = todayVN()
	return (
		<div className='pb-10'>
			<PageHeader title='Bài viết' desc={`${a.data.length} bài viết. Menu “Bài viết” trên web tự hiện khi có ít nhất một bài đã đăng.`} action={<Link href='/admin/articles/new' className={btnPrimary}>Thêm bài viết</Link>} />
			<div className='overflow-x-auto rounded-lg border border-slate-200 bg-white'>
				<table className='w-full text-left text-sm'>
					<thead className='border-b border-slate-200 bg-slate-50 text-slate-600'>
						<tr>
							<th className='px-4 py-2 font-medium'>Bài viết</th>
							<th className='px-4 py-2 font-medium'>Danh mục</th>
							<th className='px-4 py-2 font-medium'>Ngày đăng</th>
							<th className='px-4 py-2 font-medium'>Trạng thái</th>
							<th className='px-4 py-2' />
						</tr>
					</thead>
					<tbody className='divide-y divide-slate-100'>
						{a.data.map((r) => {
							const [label, cls] = status(r, today)
							return (
								<tr key={r.id} className='hover:bg-slate-50'>
									<td className='px-4 py-2'>
										<div className='flex items-center gap-3'>
											{r.cover ? (
												// eslint-disable-next-line @next/next/no-img-element
												<img src={r.cover} alt='' className='h-12 w-20 rounded object-cover bg-slate-50' />
											) : (
												<span className='h-12 w-20 rounded bg-slate-100' />
											)}
											<span className='font-medium text-slate-900'>{r.title}</span>
										</div>
									</td>
									<td className='px-4 py-2 text-slate-600'>{catName[r.category_id] || '—'}</td>
									<td className='px-4 py-2 text-slate-600'>{r.published_at}</td>
									<td className='px-4 py-2'><span className={`rounded-full px-2 py-0.5 text-xs ${cls}`}>{label}</span></td>
									<td className='px-4 py-2 text-right'><Link href={`/admin/articles/${r.id}`} className='text-primary underline'>Sửa</Link></td>
								</tr>
							)
						})}
					</tbody>
				</table>
				{!a.data.length && <p className='p-6 text-center text-sm text-slate-500'>Chưa có bài viết nào.</p>}
			</div>
		</div>
	)
}
