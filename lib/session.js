// Đăng nhập quản trị: tạo và kiểm tra "vé" đăng nhập (cookie có chữ ký).
// Dùng Web Crypto nên chạy được cả trong middleware lẫn server.
const enc = new TextEncoder()

export const SESSION_COOKIE = 'admin_session'
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7 // 7 ngày

async function hmac(secret, data) {
	const key = await crypto.subtle.importKey(
		'raw',
		enc.encode(secret),
		{ name: 'HMAC', hash: 'SHA-256' },
		false,
		['sign']
	)
	const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data))
	return Array.from(new Uint8Array(sig))
		.map((b) => b.toString(16).padStart(2, '0'))
		.join('')
}

function safeEqual(a, b) {
	if (a.length !== b.length) return false
	let r = 0
	for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i)
	return r === 0
}

export async function createToken(secret) {
	const exp = Date.now() + SESSION_MAX_AGE * 1000
	const sig = await hmac(secret, String(exp))
	return `${exp}.${sig}`
}

export async function verifyToken(token, secret) {
	if (!token || !secret) return false
	const [exp, sig] = token.split('.')
	if (!exp || !sig || Number(exp) < Date.now()) return false
	return safeEqual(sig, await hmac(secret, exp))
}
