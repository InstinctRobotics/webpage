import DownloadPage from '@/components/site/DownloadPage'
import { buildMetadata } from '@/components/site/Shell'
import { en } from '@/content/en'

export const metadata = buildMetadata(en, 'download')

export default function Page() {
  return <DownloadPage dict={en} />
}
