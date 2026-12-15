import { SUPPORTS } from './homepage'

// Khối dịch vụ hỗ trợ mặc định (dự phòng)
export const DEFAULT_SUPPORT_ITEMS = SUPPORTS.map((x) => ({ name: x.name, icon: x.icon, desc: x.desc }))
