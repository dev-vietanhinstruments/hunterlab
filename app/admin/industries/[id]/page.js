import { notFound } from 'next/navigation'
import { adminDb } from '@/lib/admin-db'
import { normIndustry } from '@/lib/admin-forms'
import { industryPath } from '@/lib/paths'
import { PageHeader, Notice } from '@/components/admin/ui'
import IndustryForm from '@/components/admin/IndustryForm'

export default async function EditIndustry({ params }) {
	const id = Number(params.id)
	if (!Number.isInteger(id)) notFound()
	const c = adminDb()
	const [i, p, k] = await Promise.all([
		c.from('industries').select('*').eq('id', id).maybeSingle(),
		c.from('products').select('id,name,category_id').contains('industries', [id]).order('sort_order'),
		c.from('categories').select('id,show_in_industries'),
	])
	const err = i.error || p.error || k.error
	if (err) return <Notice type='error'>{err.message}</Notice>
	if (!i.data) notFound()
	const shown = new Set(k.data.filter((x) => x.show_in_industries).map((x) => x.id))
	return (
		<div>
			<PageHeader title='Sửa lĩnh vực' desc={i.data.name} />
			<IndustryForm
				key={i.data.updated_at}
				initial={normIndustry(i.data)}
				publicUrl={industryPath(i.data)}
				linkedProducts={p.data.filter((x) => shown.has(x.category_id))}
			/>
		</div>
	)
}
