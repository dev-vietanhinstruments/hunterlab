import Link from 'next/link'
import { adminDb } from '@/lib/admin-db'
import { industryPath } from '@/lib/paths'
import { PageHeader, Notice, btnPrimary } from '@/components/admin/ui'

export default async function IndustriesPage() {
	const { data, error } = await adminDb().from('industries').select('id,name,icon,published').order('sort_order').order('id')
	if (error) return <Notice type='error'>{error.message}</Notice>
	return (
		<div className='pb-10'>
			<PageHeader title='Lĩnh vực' desc={`${data.length} lĩnh vực`} action={<Link href='/admin/industries/new' className={btnPrimary}>Thêm lĩnh vực</Link>} />
			<div className='overflow-x-auto rounded-lg border border-slate-200 bg-white'>
				<table className='w-full text-left text-sm'>
					<tbody className='divide-y divide-slate-100'>
						{data.map((r) => (
							<tr key={r.id} className='hover:bg-slate-50'>
								<td className='px-4 py-2'>
									<Link href={`/admin/industries/${r.id}`} className='flex items-center gap-3'>
										<span className='flex h-9 w-9 items-center justify-center rounded bg-slate-100 p-1.5'>
											{/* eslint-disable-next-line @next/next/no-img-element */}
											{r.icon && <img src={r.icon} alt='' className='max-h-full max-w-full object-contain' />}
										</span>
										<span className='font-medium text-slate-900'>{r.name}</span>
									</Link>
								</td>
								<td className='px-4 py-2'>
									<span className={`rounded-full px-2 py-0.5 text-xs ${r.published ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>
										{r.published ? 'Đã đăng' : 'Bản nháp'}
									</span>
								</td>
								<td className='whitespace-nowrap px-4 py-2 text-right'>
									<a href={industryPath(r)} target='_blank' rel='noreferrer' className='mr-3 text-slate-500 underline'>Xem</a>
									<Link href={`/admin/industries/${r.id}`} className='text-primary underline'>Sửa</Link>
								</td>
							</tr>
						))}
					</tbody>
				</table>
				{!data.length && <p className='p-6 text-center text-sm text-slate-500'>Chưa có lĩnh vực nào.</p>}
			</div>
		</div>
	)
}
