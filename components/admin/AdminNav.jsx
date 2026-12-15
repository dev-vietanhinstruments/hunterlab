'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { logout } from '@/app/admin/actions'
import Icon from './icons'

const GROUPS = [
	{ items: [{ href: '/admin', label: 'Tổng quan', icon: 'home', exact: true }] },
	{
		title: 'Sản phẩm',
		items: [
			{ href: '/admin/products', label: 'Sản phẩm', icon: 'box' },
			{ href: '/admin/categories', label: 'Danh mục sản phẩm', icon: 'folder' },
			{ href: '/admin/industries', label: 'Lĩnh vực', icon: 'grid' },
		],
	},
	{
		title: 'Bài viết',
		items: [
			{ href: '/admin/articles', label: 'Bài viết', icon: 'doc' },
			{ href: '/admin/article-categories', label: 'Danh mục bài viết', icon: 'tag' },
			{ href: '/admin/faqs', label: 'Câu hỏi thường gặp', icon: 'help' },
		],
	},
	{
		title: 'Giao diện web',
		items: [
			{ href: '/admin/banners', label: 'Banner', icon: 'image' },
			{ href: '/admin/partners', label: 'Đối tác', icon: 'users' },
			{ href: '/admin/standards', label: 'Tiêu chuẩn', icon: 'shield' },
			{ href: '/admin/pages', label: 'Trang tĩnh', icon: 'file' },
		],
	},
	{
		title: 'Hệ thống',
		items: [
			{ href: '/admin/media', label: 'Thư viện ảnh', icon: 'library' },
			{ href: '/admin/settings', label: 'Cài đặt chung', icon: 'settings' },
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

	const linkBase = 'flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2 text-sm transition-colors'

	return (
		<aside className='shrink-0 bg-primary text-white md:sticky md:top-0 md:flex md:h-screen md:w-64 md:flex-col'>
			<div className='flex shrink-0 items-center justify-between px-4 py-3 md:px-5 md:py-5'>
				<div className='flex items-center gap-3'>
					<div className='flex size-9 items-center justify-center rounded-lg bg-white/10 text-base font-bold ring-1 ring-white/20'>H</div>
					<div>
						<div className='text-base font-semibold leading-tight'>HunterLab</div>
						<div className='text-xs text-white/60'>Trang quản trị</div>
					</div>
				</div>
				<button onClick={onLogout} className='text-sm text-white/80 underline md:hidden'>
					Đăng xuất
				</button>
			</div>
			<nav className='admin-scroll flex gap-1 overflow-x-auto px-3 pb-3 md:min-h-0 md:flex-1 md:flex-col md:overflow-x-hidden md:overflow-y-auto'>
				{GROUPS.map((g, gi) => (
					<div key={gi} className='flex gap-1 md:mb-3 md:flex-col'>
						{g.title && (
							<div className='hidden px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-white/45 md:block'>
								{g.title}
							</div>
						)}
						{g.items.map((it) => (
							<Link
								key={it.href}
								href={it.href}
								className={`${linkBase} ${
									active(it)
										? 'bg-white/15 font-medium text-white shadow-sm ring-1 ring-white/10'
										: 'text-white/75 hover:bg-white/10 hover:text-white'
								}`}>
								<Icon name={it.icon} className={`size-[18px] ${active(it) ? 'text-white' : 'text-white/60'}`} />
								{it.label}
							</Link>
						))}
					</div>
				))}
			</nav>
			<div className='hidden shrink-0 border-t border-white/10 p-3 text-sm md:block'>
				<a href='/' target='_blank' rel='noreferrer' className={`${linkBase} text-white/75 hover:bg-white/10 hover:text-white`}>
					<Icon name='external' className='size-[18px] text-white/60' />
					Xem website
				</a>
				<button onClick={onLogout} className={`${linkBase} w-full text-left text-white/75 hover:bg-white/10 hover:text-white`}>
					<Icon name='logout' className='size-[18px] text-white/60' />
					Đăng xuất
				</button>
			</div>
		</aside>
	)
}
