import { revalidatePath, revalidateTag } from 'next/cache'

// Gọi sau mỗi lần lưu để web công khai cập nhật ngay.
export function refreshPublicSite() {
	revalidateTag('catalog')
	revalidatePath('/', 'layout')
	revalidatePath('/sitemap.xml')
}
