import Home from '@/components/site/Home'
import { buildMetadata } from '@/components/site/Shell'
import { it } from '@/content/it'

export const metadata = buildMetadata(it, 'home')

export default function Page() {
  return <Home dict={it} />
}
