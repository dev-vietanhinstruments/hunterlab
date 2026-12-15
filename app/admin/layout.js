import { isAdmin } from '@/lib/auth'
import AdminNav from '@/components/admin/AdminNav'

export const metadata = {
	title: { absolute: 'Quản trị HunterLab' },
	robots: { index: false, follow: false },
}
export const dynamic = 'force-dynamic'

export default async function AdminLayout({ children }) {
	const ok = await isAdmin()
	if (!ok) return <div className='min-h-screen bg-slate-50'>{children}</div>
	return (
		<div className='admin-shell min-h-screen bg-slate-50 md:flex'>
			<AdminNav />
			<main className='min-w-0 flex-1 p-4 pb-0 md:p-8 md:pb-0 max-w-6xl'>{children}</main>
		</div>
	)
}
