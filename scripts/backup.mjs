// Sao lưu toàn bộ dữ liệu Supabase ra thư mục backup-out/ (JSON + file trong kho ảnh).
// Chạy bởi GitHub Actions hằng tuần. Cần biến môi trường SUPABASE_URL, SUPABASE_SECRET_KEY.
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'

const URL_ = process.env.SUPABASE_URL
const KEY = process.env.SUPABASE_SECRET_KEY
if (!URL_ || !KEY) {
	console.error('Thiếu SUPABASE_URL hoặc SUPABASE_SECRET_KEY (chưa đặt trong GitHub Secrets).')
	process.exit(1)
}
const headers = { apikey: KEY, Authorization: `Bearer ${KEY}` }
const OUT = 'backup-out'
const TABLES = ['categories', 'industries', 'products', 'settings', 'banners', 'partners', 'standards', 'pages', 'article_categories', 'articles', 'faqs']
const BUCKET = 'media'

async function getJson(path, init = {}) {
	const r = await fetch(`${URL_}${path}`, { ...init, headers: { ...headers, ...(init.headers || {}) } })
	if (!r.ok) throw new Error(`${path} → HTTP ${r.status} ${await r.text()}`)
	return r.json()
}

async function readTable(t) {
	const rows = []
	for (let from = 0; ; from += 1000) {
		const page = await getJson(`/rest/v1/${t}?select=*&order=${t === 'settings' || t === 'pages' ? 'updated_at' : 'id'}.asc`, {
			headers: { Range: `${from}-${from + 999}` },
		})
		rows.push(...page)
		if (page.length < 1000) break
	}
	return rows
}

await mkdir(OUT, { recursive: true })
const summary = {}
for (const t of TABLES) {
	const rows = await readTable(t)
	await writeFile(join(OUT, `${t}.json`), JSON.stringify(rows, null, 2))
	summary[t] = rows.length
	console.log(`${t}: ${rows.length} dòng`)
}

// Các file trong kho ảnh (ảnh, PDF đã tải lên)
let files = 0
const list = await getJson(`/storage/v1/object/list/${BUCKET}`, {
	method: 'POST',
	headers: { 'Content-Type': 'application/json' },
	body: JSON.stringify({ prefix: '', limit: 1000, offset: 0 }),
})
for (const f of list.filter((x) => x.id)) {
	const r = await fetch(`${URL_}/storage/v1/object/${BUCKET}/${encodeURIComponent(f.name)}`, { headers })
	if (!r.ok) {
		console.error(`Bỏ qua ${f.name}: HTTP ${r.status}`)
		continue
	}
	const dest = join(OUT, 'media', f.name)
	await mkdir(dirname(dest), { recursive: true })
	await writeFile(dest, Buffer.from(await r.arrayBuffer()))
	files++
}
summary.media_files = files
console.log(`kho ảnh: ${files} file`)

await writeFile(join(OUT, 'README.txt'), `Sao lưu HunterLab ${new Date().toISOString()}\n${JSON.stringify(summary, null, 2)}\n`)
