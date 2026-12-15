'use client'
import { usePathname } from 'next/navigation'

// Ẩn các nút nổi (Zalo, gọi điện) trong trang quản trị.
export default function HideOnAdmin({ children }) {
	const pathname = usePathname()
	if (pathname && pathname.startsWith('/admin')) return null
	return children
}
