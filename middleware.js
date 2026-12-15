import { NextResponse } from 'next/server'
import { SESSION_COOKIE, verifyToken } from '@/lib/session'

// Chặn mọi trang /admin nếu chưa đăng nhập (trừ trang đăng nhập).
export async function middleware(request) {
	const { pathname } = request.nextUrl
	const isLogin = pathname === '/admin/login'
	const token = request.cookies.get(SESSION_COOKIE)?.value
	const ok = await verifyToken(token, process.env.SESSION_SECRET)

	let response
	if (!ok && !isLogin) {
		const url = request.nextUrl.clone()
		url.pathname = '/admin/login'
		url.search = ''
		response = NextResponse.redirect(url)
	} else if (ok && isLogin) {
		const url = request.nextUrl.clone()
		url.pathname = '/admin'
		response = NextResponse.redirect(url)
	} else {
		response = NextResponse.next()
	}
	// Không cho Google lập chỉ mục trang quản trị
	response.headers.set('X-Robots-Tag', 'noindex, nofollow')
	return response
}

export const config = {
	matcher: ['/admin/:path*'],
}
