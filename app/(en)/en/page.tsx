import Home from '@/components/site/Home'
import { buildMetadata } from '@/components/site/Shell'
import { en } from '@/content/en'

export const metadata = buildMetadata(en, 'home')

export default function Page() {
  return <Home dict={en} />
}
