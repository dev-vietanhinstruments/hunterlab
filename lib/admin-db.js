import { redirect } from 'next/navigation'
import { db, isDbConfigured } from './supabase'

// Dùng trong các trang quản trị cần dữ liệu. Chưa kết nối → quay về Tổng quan để xem hướng dẫn.
export function adminDb() {
	if (!isDbConfigured()) redirect('/admin')
	return db({ fresh: true })
}
