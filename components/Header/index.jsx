import { getSettings } from '@/lib/settings'
import { getArticles } from '@/lib/articles'
import HeaderView from './HeaderView'

export default async function Header() {
	const [settings, articles] = await Promise.all([getSettings(), getArticles()])
	return <HeaderView settings={settings} hasArticles={articles.length > 0} />
}
