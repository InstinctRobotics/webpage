import Shell from '@/components/site/Shell'
import { it } from '@/content/it'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <Shell locale="it" description={it.meta.description}>
      {children}
    </Shell>
  )
}
