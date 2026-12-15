export const BANNERS = [
	'/banners/5.png',
	'/banners/6.png',
]

export const STANDARDS = [
	{
		name: 'tappi',
		image: '/standards/tappi.webp',
		desc: 'Hiệp hội Giấy và Bột giấy Hoa Kỳ (TAPPI) đặt ra các tiêu chuẩn về chất lượng giấy, bạn có thể dễ dàng xác minh bằng máy quang phổ.',
	},
	{
		name: 'astm',
		image: '/standards/astm.webp',
		desc: 'ASTM công bố các tiêu chuẩn cho nhiều ngành công nghiệp khác nhau, bao gồm dệt may, nhựa và sơn. Bằng cách xác nhận chất lượng thông qua máy quang phổ, bạn có thể đảm bảo sản phẩm của mình đạt tiêu chuẩn.',
	},
	{
		name: 'iso',
		image: '/standards/iso.webp',
		desc: 'Từ việc kiểm tra an toàn thực phẩm đến thử nghiệm và hiệu chuẩn, phương pháp quang phổ có thể giúp tổ chức của bạn đáp ứng nhiều tiêu chuẩn kiểm soát chất lượng của Tổ chức Tiêu chuẩn hóa Quốc tế (ISO).',
	},
]

export const PRODUCTS = [
    {
        name: "Máy Đo Màu Quang Phổ Để Bàn",
        image: "/products/Agera_L2-HeroBanner_Image.webp",
        href: "/products#benchtop",
    },
    {
        name: "Máy Đo Màu Quang Phổ Di Động",
        image: "/products/miniscan-ez-spectrophotometer.png",
		href: "/products#portable",
    },
    {
        name: "Thiết Bị Phân Tích Màu Sắc Và Kiểm Soát Quy Trình",
        image: "/products/spectratrend-ht-spectrophotometer.png",
		href: "/products#control",
    },
    {
        name: "Phần Mềm Kiểm Soát Chất Lượng Màu",
        image: "/products/easymatch-qc-product.png",
		href: "/products#control",
    },
]

export const PARTNERS = [
	'/partners/3M-Logo.webp',
	'/partners/bristol-myers-squibb-new-logo.webp',
	'/partners/DuPont-Logo-500x313.webp',
	'/partners/Fritolay_company_logo.svg.webp',
	'/partners/Johnson-and-Johnson-logo.webp',
	'/partners/kraftHeinzLogo.webp',
	'/partners/Mars_Wrigley_Logo_1800x945.webp',
	'/partners/MDLZ_SMR_Logo_Black_RGB.webp',
	'/partners/Pfizer_Logo_Color_RGB.webp',
	'/partners/tesla-logo-2200x2800.webp',
]

export const SUPPORTS = [
	{
		name: 'Tư vấn',
		icon: '/support/support.svg',
		desc: 'Đăng ký nhận tư vấn về các giải pháp từ Việt Anh.',
		href: 'tel:0937998390',
	},
	{
		name: 'Bảo trì, bảo hành',
		icon: '/support/maintain.svg',
		desc: 'Nhận thêm 3 tháng bảo hành khi đăng ký sản phẩm mới.',
		href: 'tel:0937998390',
	},
	{
		name: 'Liên hệ',
		icon: '/support/contact.svg',
		desc: 'Liên hệ ngay với Việt Anh về sản phẩm, dịch vụ hoặc vấn đề kỹ thuật.',
		href: 'tel:0937998390',
	},
]

// Banner mặc định (dùng khi bảng banners trong Supabase còn trống hoặc lỗi)
export const DEFAULT_BANNERS = {
	home: [{ title: 'Hunterlab', image: '/banners/banner.png' }],
	inner: BANNERS.map((image, i) => ({ title: `Banner ${i + 1}`, image })),
}

// Tên đối tác dự phòng (theo thứ tự PARTNERS)
export const PARTNER_NAMES = ['3M','Bristol Myers Squibb','DuPont','Frito-Lay','Johnson & Johnson','Kraft Heinz','Mars Wrigley','Mondelez','Pfizer','Tesla']
