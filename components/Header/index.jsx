import { getSettings } from '@/lib/settings'
import { getArticles } from '@/lib/articles'
import { getFaqs } from '@/lib/faqs'
import HeaderView from './HeaderView'

export default async function Header() {
	const [settings, articles, faqs] = await Promise.all([getSettings(), getArticles(), getFaqs()])
	return <HeaderView settings={settings} hasArticles={articles.length > 0} hasFaq={faqs.length > 0} />
}
