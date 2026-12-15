import { adminDb } from '@/lib/admin-db'
import { MEDIA_BUCKET } from '@/lib/supabase'
import { PageHeader, Notice } from '@/components/admin/ui'
import MediaManager from './MediaManager'

export default async function MediaPage() {
	const c = adminDb()
	const { data, error } = await c.storage
		.from(MEDIA_BUCKET)
		.list('', { limit: 300, sortBy: { column: 'created_at', order: 'desc' } })
	if (error) {
		return (
			<div>
				<PageHeader title='Thư viện ảnh' />
				<Notice type='error'>
					Chưa mở được kho ảnh: {error.message}. Hãy chạy file <code>supabase/schema.sql</code> (có bước tạo kho “media”).
				</Notice>
			</div>
		)
	}
	const files = data
		.filter((f) => f.id) // bỏ thư mục
		.map((f) => ({
			name: f.name,
			size: f.metadata?.size || 0,
			url: c.storage.from(MEDIA_BUCKET).getPublicUrl(f.name).data.publicUrl,
		}))
	return (
		<div className='pb-10'>
			<PageHeader title='Thư viện ảnh' desc='Ảnh và PDF đã tải lên. Dùng nút “Sao chép link” để dán vào chỗ khác khi cần. Ảnh lớn được tự thu nhỏ khi tải lên.' />
			<MediaManager files={files} />
		</div>
	)
}
