import Header from '@/components/header'
import Footer from '@/components/footer'
import Drawers from '@/components/drawers'
import EditorialSplash from '@/components/editorial-splash'
import ScrollChrome from '@/components/scroll-chrome'

export default function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-background text-foreground transition-colors duration-500">
      <EditorialSplash />
      <ScrollChrome />
      <Header />
      <div className="flex-1">{children}</div>
      <Footer />
      <Drawers />
    </div>
  )
}
