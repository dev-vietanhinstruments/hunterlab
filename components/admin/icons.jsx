// Biểu tượng đơn giản cho trang quản trị (nét mảnh, đổi màu theo chữ).
const P = {
	home: 'M3 11l9-8 9 8M5 10v10h14V10',
	box: 'M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zM12 12l8-4.5M12 12v9M12 12L4 7.5',
	folder: 'M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z',
	grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
	doc: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6',
	tag: 'M3 12V4h8l10 10-8 8L3 12zM7.5 8.5h.01',
	help: 'M12 21a9 9 0 100-18 9 9 0 000 18zM9.5 9.5a2.5 2.5 0 115 0c0 1.5-2.5 2-2.5 3.5M12 17h.01',
	image: 'M3 5h18v14H3zM3 15l5-5 4 4 3-3 6 6M8.5 8.5h.01',
	users: 'M16 20v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1M9.5 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM21 20v-1a4 4 0 00-3-3.9M16 4.1a3.5 3.5 0 010 6.8',
	shield: 'M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3zM9 12l2 2 4-4',
	file: 'M6 3h9l4 4v14H6zM9 12h7M9 16h7M9 8h3',
	library: 'M4 6h14v12H4zM8 3h13v12M4 14l4-4 4 4',
	settings: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 5v4M8 15v4',
	external: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
	logout: 'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10',
	plus: 'M12 5v14M5 12h14',
}

export default function Icon({ name, className = 'size-5' }) {
	return (
		<svg
			xmlns='http://www.w3.org/2000/svg'
			viewBox='0 0 24 24'
			fill='none'
			stroke='currentColor'
			strokeWidth='1.6'
			strokeLinecap='round'
			strokeLinejoin='round'
			className={`shrink-0 ${className}`}
			aria-hidden='true'>
			<path d={P[name]} />
		</svg>
	)
}
