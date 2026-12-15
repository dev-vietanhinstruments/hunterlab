import { getSettings } from '@/lib/settings'
import HeaderView from './HeaderView'

export default async function Header() {
	const settings = await getSettings()
	return <HeaderView settings={settings} />
}
