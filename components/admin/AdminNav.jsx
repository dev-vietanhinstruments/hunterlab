'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { logout } from '@/app/admin/actions'

const GROUPS = [
	{ items: [{ href: '/admin', label: 'Tổng quan', exact: true }] },
	{
		title: 'Sản phẩm',
		items: [
			{ href: '/admin/products', label: 'Sản phẩm' },
			{ href: '/admin/categories', label: 'Danh mục sản phẩm' },
			{ href: '/admin/industries', label: 'Lĩnh vực' },
		],
	},
	{
		title: 'Bài viết',
		items: [
			{ href: '/admin/articles', label: 'Bài viết' },
			{ href: '/admin/article-categories', label: 'Danh mục bài viết' },
			{ href: '/admin/faqs', label: 'Câu hỏi thường gặp' },
		],
	},
	{
		title: 'Giao diện web',
		items: [
			{ href: '/admin/banners', label: 'Banner' },
			{ href: '/admin/partners', label: 'Đối tác' },
			{ href: '/admin/standards', label: 'Tiêu chuẩn' },
			{ href: '/admin/pages', label: 'Trang tĩnh' },
		],
	},
	{
		title: 'Hệ thống',
		items: [
			{ href: '/admin/media', label: 'Thư viện ảnh' },
			{ href: '/admin/settings', label: 'Cài đặt chung' },
		],
	},
]

export default function AdminNav() {
	const pathname = usePathname()
	const router = useRouter()
	const active = (it) => (it.exact ? pathname === it.href : pathname.startsWith(it.href))

	async function onLogout() {
		await logout()
		router.replace('/admin/login')
		router.refresh()
	}

	return (
		<aside className='md:sticky md:top-0 md:flex md:h-screen md:w-56 md:flex-col shrink-0 border-b md:border-b-0 md:border-r border-slate-200 bg-white'>
			<div className='px-4 py-3 md:py-5 flex items-center justify-between md:block shrink-0'>
				<div>
					<div className='text-base font-semibold text-primary'>HunterLab</div>
					<div className='text-xs text-slate-500'>Trang quản trị</div>
				</div>
				<button onClick={onLogout} className='md:hidden text-sm text-slate-600 underline'>
					Đăng xuất
				</button>
			</div>
			<nav className='flex md:flex-col md:flex-1 md:min-h-0 gap-1 overflow-x-auto md:overflow-x-hidden md:overflow-y-auto px-2 pb-2 md:pb-3'>
				{GROUPS.map((g, gi) => (
					<div key={gi} className='flex md:flex-col gap-1 md:mb-2'>
						{g.title && (
							<div className='hidden md:block px-3 pt-2 pb-1 text-xs font-semibold uppercase tracking-wide text-slate-400'>
								{g.title}
							</div>
						)}
						{g.items.map((it) => (
							<Link
								key={it.href}
								href={it.href}
								className={`whitespace-nowrap rounded-md px-3 py-2 text-sm ${
									active(it)
										? 'bg-primary/10 font-medium text-primary'
										: 'text-slate-700 hover:bg-slate-100'
								}`}>
								{it.label}
							</Link>
						))}
					</div>
				))}
			</nav>
			<div className='hidden md:block shrink-0 border-t border-slate-200 p-3 text-sm'>
				<a href='/' target='_blank' rel='noreferrer' className='block rounded-md px-3 py-2 text-slate-700 hover:bg-slate-100'>
					Xem website
				</a>
				<button onClick={onLogout} className='w-full text-left rounded-md px-3 py-2 text-slate-700 hover:bg-slate-100'>
					Đăng xuất
				</button>
			</div>
		</aside>
	)
}
