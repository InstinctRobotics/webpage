import Shell from '@/components/site/Shell'
import { en } from '@/content/en'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <Shell locale="en" description={en.meta.description}>
      {children}
    </Shell>
  )
}
