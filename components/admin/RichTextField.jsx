'use client'
import { useEffect } from 'react'
import { marked } from 'marked'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Link from '@tiptap/extension-link'
import TextStyle from '@tiptap/extension-text-style'
import Color from '@tiptap/extension-color'
import Image from '@tiptap/extension-image'
import { Mark } from '@tiptap/core'

// Cỡ "Chữ nhỏ" -> thẻ <small>
const Small = Mark.create({
	name: 'small',
	parseHTML: () => [{ tag: 'small' }],
	renderHTML: () => ['small', 0],
})

const COLORS = [
	['#0f172a', 'Đen'],
	['#1E1464', 'Xanh đậm (thương hiệu)'],
	['#007784', 'Xanh ngọc (thương hiệu)'],
	['#C62828', 'Đỏ'],
	['#475569', 'Xám'],
]

const LOOKS_LIKE_HTML = /^\s*<(p|h[1-6]|ul|ol|blockquote)[\s>]/i

// Nội dung cũ (Markdown, có thể lẫn <br>) -> HTML để khung soạn thảo hiểu
export function toEditorHtml(value) {
	const v = value || ''
	if (!v.trim()) return ''
	if (LOOKS_LIKE_HTML.test(v)) return v
	const md = v.replace(/(<br\s*\/?>\s*){2,}/gi, '\n\n').replace(/<br\s*\/?>/gi, '\n')
	return marked(md, { breaks: true })
}

const btn = (on) =>
	`rounded px-2 py-1 text-sm border ${on ? 'bg-primary text-white border-primary' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}`

export default function RichTextField({ label, value, onChange, required, hint, imagePicker }) {
	const editor = useEditor({
		immediatelyRender: false,
		extensions: [
			StarterKit.configure({ heading: { levels: [2, 3] }, code: false, codeBlock: false, horizontalRule: false }),
			Underline,
			Link.configure({ openOnClick: false }),
			TextStyle,
			Color,
			Small,
			Image,
		],
		content: toEditorHtml(value),
		editorProps: {
			attributes: { class: 'rich-content min-h-[8rem] p-3 text-sm text-slate-900 focus:outline-none' },
		},
		onUpdate: ({ editor }) => onChange(editor.isEmpty ? '' : editor.getHTML()),
	})

	useEffect(() => () => editor?.destroy(), [editor])
	if (!editor) return <div className='mb-4 h-32 rounded-md border border-slate-200 bg-slate-50' />

	const size = editor.isActive('heading', { level: 2 }) ? 'h2' : editor.isActive('heading', { level: 3 }) ? 'h3' : editor.isActive('small') ? 'small' : 'p'

	function setSize(v) {
		const c = editor.chain().focus().unsetMark('small')
		if (v === 'h2') c.setHeading({ level: 2 }).run()
		else if (v === 'h3') c.setHeading({ level: 3 }).run()
		else if (v === 'small') c.setParagraph().setMark('small').run()
		else c.setParagraph().run()
	}

	function setLink() {
		const prev = editor.getAttributes('link').href || ''
		const url = window.prompt('Dán đường dẫn liên kết (để trống để gỡ liên kết):', prev)
		if (url === null) return
		if (url === '') editor.chain().focus().unsetLink().run()
		else editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
	}

	return (
		<div className='mb-4'>
			<span className='mb-1 block text-sm font-medium text-slate-800'>
				{label}
				{required && <span className='text-red-600'> *</span>}
			</span>
			<div className='rounded-md border border-slate-300 bg-white'>
				<div className='flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50 p-2'>
					<select
						className='rounded border border-slate-200 bg-white px-2 py-1 text-sm'
						value={size}
						onChange={(e) => setSize(e.target.value)}
						title='Cỡ chữ'
					>
						<option value='p'>Chữ thường</option>
						<option value='h2'>Tiêu đề lớn</option>
						<option value='h3'>Tiêu đề nhỏ</option>
						<option value='small'>Chữ nhỏ</option>
					</select>
					<button type='button' className={btn(editor.isActive('bold'))} onClick={() => editor.chain().focus().toggleBold().run()} title='In đậm'><b>B</b></button>
					<button type='button' className={btn(editor.isActive('italic'))} onClick={() => editor.chain().focus().toggleItalic().run()} title='In nghiêng'><i>I</i></button>
					<button type='button' className={btn(editor.isActive('underline'))} onClick={() => editor.chain().focus().toggleUnderline().run()} title='Gạch chân'><u>U</u></button>
					<button type='button' className={btn(editor.isActive('bulletList'))} onClick={() => editor.chain().focus().toggleBulletList().run()} title='Danh sách chấm'>• Danh sách</button>
					<button type='button' className={btn(editor.isActive('orderedList'))} onClick={() => editor.chain().focus().toggleOrderedList().run()} title='Danh sách số'>1. Danh sách</button>
					<button type='button' className={btn(editor.isActive('link'))} onClick={setLink} title='Chèn liên kết'>Liên kết</button>
					{imagePicker && imagePicker((url) => editor.chain().focus().setImage({ src: url }).run())}
					<span className='ml-2 text-xs text-slate-500'>Màu chữ:</span>
					{COLORS.map(([c, name]) => (
						<button
							type='button'
							key={c}
							title={name}
							onClick={() => editor.chain().focus().setColor(c).run()}
							className='h-6 w-6 rounded-full border border-slate-300'
							style={{ background: c }}
						/>
					))}
					<button type='button' className={btn(false)} onClick={() => editor.chain().focus().unsetColor().run()} title='Về màu mặc định'>Bỏ màu</button>
				</div>
				<EditorContent editor={editor} />
			</div>
			{hint && <p className='mt-1 text-xs text-slate-500'>{hint}</p>}
		</div>
	)
}
