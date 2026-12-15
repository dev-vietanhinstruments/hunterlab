import StaticPage, { staticMetadata } from '@/components/StaticPage'

export const dynamic = 'force-dynamic'
export const generateMetadata = () => staticMetadata('terms')

export default function Page() {
	return <StaticPage slug='terms' />
}
