import { cookies } from 'next/headers'
import { SESSION_COOKIE, verifyToken } from './session'

export async function isAdmin() {
	const token = cookies().get(SESSION_COOKIE)?.value
	return verifyToken(token, process.env.SESSION_SECRET)
}

// Mọi thao tác ghi dữ liệu đều phải gọi hàm này trước.
export async function requireAdmin() {
	if (!(await isAdmin())) throw new Error('UNAUTHORIZED')
}
