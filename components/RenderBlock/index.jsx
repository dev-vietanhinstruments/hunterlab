'use client'
import { marked } from 'marked';

// Hiển thị nội dung: hiểu cả HTML từ khung soạn thảo lẫn Markdown cũ.
export default function RenderMarkdownBlock({ content, className = '', props }) {
    const html = marked(content || '', { breaks: true })

	return (
		<div className={`rich-content ${className}`} dangerouslySetInnerHTML={{ __html: html }} {...props}/>
	)
}
