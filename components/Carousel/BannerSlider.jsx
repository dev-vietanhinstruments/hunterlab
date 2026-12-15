'use client'
import { useEffect, useState } from 'react'
import Slider from 'react-slick'
import 'slick-carousel/slick/slick.css'
import 'slick-carousel/slick/slick-theme.css'

const todayVN = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' })

// Slider banner. Banner hết hạn tự ẩn ngay khi khách mở trang (kiểm tra lại ở trình duyệt).
export default function BannerSlider({ banners }) {
	const [items, setItems] = useState(banners)
	useEffect(() => {
		const t = todayVN()
		setItems(banners.filter((b) => (!b.start || b.start <= t) && (!b.end || b.end >= t)))
	}, [banners])

	if (!items.length) return null
	const settings = {
		infinite: items.length > 1,
		speed: 500,
		slidesToShow: 1,
		slidesToScroll: 1,
		autoplay: items.length > 1,
		autoplaySpeed: 3000,
		arrows: items.length > 1,
	}
	return (
		<Slider {...settings}>
			{items.map((b, i) => {
				const pic = (
					<picture>
						{b.imageMobile && <source media='(max-width: 639px)' srcSet={b.imageMobile} />}
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img src={b.image} alt={b.title || `Banner ${i + 1}`} className='w-full h-auto' loading={i === 0 ? 'eager' : 'lazy'} />
					</picture>
				)
				return b.link ? (
					<a key={b.id ?? i} href={b.link} aria-label={b.title || `Banner ${i + 1}`}>{pic}</a>
				) : (
					<div key={b.id ?? i}>{pic}</div>
				)
			})}
		</Slider>
	)
}
