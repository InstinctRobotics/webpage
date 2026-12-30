import PrivacyPage from '@/components/site/PrivacyPage'
import { buildMetadata } from '@/components/site/Shell'
import { en } from '@/content/en'

export const metadata = buildMetadata(en, 'privacy')

export default function Page() {
  return <PrivacyPage dict={en} />
}
