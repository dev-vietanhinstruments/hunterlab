import StaticPage, { staticMetadata } from '@/components/StaticPage'

export const dynamic = 'force-dynamic'
export const generateMetadata = () => staticMetadata('privacy')

export default function Page() {
	return <StaticPage slug='privacy' />
}
