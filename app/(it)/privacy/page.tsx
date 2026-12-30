import PrivacyPage from '@/components/site/PrivacyPage'
import { buildMetadata } from '@/components/site/Shell'
import { it } from '@/content/it'

export const metadata = buildMetadata(it, 'privacy')

export default function Page() {
  return <PrivacyPage dict={it} />
}
