import Link from 'next/link'
import { db, isDbConfigured } from '@/lib/supabase'
import { PageHeader, Card, Notice, btnPrimary, btnGhost } from '@/components/admin/ui'
import ImportButton from './ImportButton'
import Icon from '@/components/admin/icons'

const ENV_VARS = [
	['SUPABASE_URL', 'Địa chỉ dự án Supabase'],
	['SUPABASE_SECRET_KEY', 'Secret key của Supabase (bắt đầu bằng sb_secret_)'],
	['ADMIN_EMAIL', 'Email đăng nhập quản trị'],
	['ADMIN_PASSWORD', 'Mật khẩu đăng nhập quản trị'],
	['SESSION_SECRET', 'Chuỗi bí mật để mã hóa phiên đăng nhập'],
]

async function loadCounts() {
	const c = db({ fresh: true })
	const count = async (table, filter) => {
		let q = c.from(table).select('id', { count: 'exact', head: true })
		if (filter) q = q.eq(...filter)
		const { count: n, error } = await q
		if (error) throw new Error(error.message)
		return n
	}
	return {
		products: await count('products'),
		drafts: await count('products', ['published', false]),
		industries: await count('industries'),
		categories: await count('categories'),
	}
}

export default async function Dashboard() {
	const configured = isDbConfigured()
	let counts = null
	let error = null
	if (configured) {
		try {
			counts = await loadCounts()
		} catch (e) {
			error = e.message
		}
	}
	const empty = counts && counts.products === 0 && counts.categories === 0 && counts.industries === 0

	return (
		<div className='pb-10'>
			<PageHeader title='Tổng quan' desc='Quản lý sản phẩm, danh mục và lĩnh vực của website hunterlab.vn.' />

			{!configured && (
				<Card title='Cần hoàn tất cài đặt' desc='Trang quản trị chưa kết nối được cơ sở dữ liệu. Website công khai vẫn chạy bình thường bằng dữ liệu cũ. Làm theo file HUONG-DAN-QUAN-TRI.md, rồi thêm các biến sau trên Vercel (Settings → Environment Variables) và Redeploy.'>
					<ul className='divide-y divide-slate-100 text-sm'>
						{ENV_VARS.map(([name, label]) => (
							<li key={name} className='flex items-center justify-between py-2'>
								<span><code className='text-slate-900'>{name}</code> <span className='text-slate-500'>— {label}</span></span>
								<span className={process.env[name] ? 'text-emerald-700' : 'text-red-700'}>
									{process.env[name] ? 'Đã có' : 'Chưa có'}
								</span>
							</li>
						))}
					</ul>
				</Card>
			)}

			{error && (
				<Card title='Chưa đọc được dữ liệu'>
					<Notice type='error'>
						{error}. Hãy kiểm tra bạn đã chạy file <code>supabase/schema.sql</code> trong Supabase SQL Editor và dán đúng SUPABASE_URL / SUPABASE_SECRET_KEY.
					</Notice>
				</Card>
			)}

			{empty && (
				<Card title='Bước đầu tiên: nhập dữ liệu hiện có' desc='Cơ sở dữ liệu đang trống. Bấm nút bên dưới để chuyển toàn bộ sản phẩm, danh mục và lĩnh vực đang có trên website vào trang quản trị. Giao diện và đường dẫn giữ nguyên. Chỉ làm một lần.'>
					<ImportButton />
				</Card>
			)}

			{counts && !empty && (
				<>
					<div className='mb-6 grid gap-4 sm:grid-cols-3'>
						{[
							['Sản phẩm', counts.products, counts.drafts ? `${counts.drafts} bản nháp` : 'Tất cả đã đăng', '/admin/products', 'box', 'bg-primary/10 text-primary'],
							['Danh mục', counts.categories, 'Nhóm sản phẩm', '/admin/categories', 'folder', 'bg-secondary/10 text-secondary'],
							['Lĩnh vực', counts.industries, 'Ngành ứng dụng', '/admin/industries', 'grid', 'bg-amber-50 text-amber-700'],
						].map(([label, n, sub, href, icon, tone]) => (
							<Link key={label} href={href} className='group flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md'>
								<span className={`flex size-12 items-center justify-center rounded-xl ${tone}`}>
									<Icon name={icon} className='size-6' />
								</span>
								<span>
									<span className='block text-3xl font-semibold leading-none text-slate-900'>{n}</span>
									<span className='mt-1 block text-sm font-medium text-slate-700'>{label}</span>
									<span className='block text-xs text-slate-500'>{sub}</span>
								</span>
							</Link>
						))}
					</div>
					<Card title='Làm nhanh'>
						<div className='flex flex-wrap gap-2'>
							<Link href='/admin/products/new' className={btnPrimary}><Icon name='plus' className='size-4' />Thêm sản phẩm</Link>
							<Link href='/admin/articles/new' className={btnGhost}><Icon name='plus' className='size-4' />Viết bài</Link>
							<Link href='/admin/industries/new' className={btnGhost}><Icon name='plus' className='size-4' />Thêm lĩnh vực</Link>
							<Link href='/admin/banners/new' className={btnGhost}><Icon name='plus' className='size-4' />Thêm banner</Link>
							<Link href='/admin/media' className={btnGhost}><Icon name='library' className='size-4' />Thư viện ảnh</Link>
						</div>
						<p className='mt-4 text-sm text-slate-500'>Sau khi lưu, website cập nhật ngay, bạn không cần làm gì thêm.</p>
					</Card>
				</>
			)}
		</div>
	)
}
