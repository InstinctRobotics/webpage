import DownloadPage from '@/components/site/DownloadPage'
import { buildMetadata } from '@/components/site/Shell'
import { it } from '@/content/it'

export const metadata = buildMetadata(it, 'download')

export default function Page() {
  return <DownloadPage dict={it} />
}
