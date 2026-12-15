import { cache } from 'react'
import { db, isDbConfigured } from './supabase'
import { DEFAULT_SETTINGS } from '@/consts/settings'

// Đọc Cài đặt chung. Lỗi hoặc chưa có dữ liệu → dùng giá trị mặc định (thông tin liên hệ hiện tại).
export function mergeSettings(saved) {
	const s = { ...DEFAULT_SETTINGS }
	if (saved && typeof saved === 'object') {
		for (const k of Object.keys(DEFAULT_SETTINGS)) {
			if (k === 'branches') {
				if (Array.isArray(saved.branches) && saved.branches.length) s.branches = saved.branches
			} else if (typeof saved[k] === 'string') {
				s[k] = saved[k]
			}
		}
	}
	return s
}

export const getSettings = cache(async () => {
	if (!isDbConfigured()) return DEFAULT_SETTINGS
	try {
		const { data, error } = await db().from('settings').select('data').eq('id', 1).maybeSingle()
		if (error) throw new Error(error.message)
		return mergeSettings(data?.data)
	} catch (e) {
		console.error('[settings] Không đọc được cài đặt, dùng mặc định:', e.message)
		return DEFAULT_SETTINGS
	}
})

export const telHref = (v) => `tel:${String(v || '').replace(/[^\d+]/g, '')}`
export const zaloHref = (v) => `https://zalo.me/${String(v || '').replace(/[^\d]/g, '')}`
