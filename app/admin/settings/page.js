import { adminDb } from '@/lib/admin-db'
import { mergeSettings } from '@/lib/settings'
import { PageHeader, Notice } from '@/components/admin/ui'
import SettingsForm from '@/components/admin/SettingsForm'

export default async function SettingsPage() {
	const c = adminDb()
	const { data, error } = await c.from('settings').select('data').eq('id', 1).maybeSingle()
	if (error) return <Notice type='error'>{error.message}</Notice>
	return (
		<div className='pb-10'>
			<PageHeader title='Cài đặt chung' desc='Thông tin liên hệ dùng chung cho đầu trang, chân trang, trang Liên hệ và nút Zalo/gọi điện nổi. Sửa một chỗ, cả web cập nhật.' />
			<SettingsForm initial={mergeSettings(data?.data)} />
		</div>
	)
}
