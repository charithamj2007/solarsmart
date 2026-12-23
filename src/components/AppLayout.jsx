import { Suspense, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import BackToTopButton from './BackToTopButton'
import Footer from './Footer'
import Header from './Header'
import SolarIntro from './SolarIntro'
import '../styles/solar-motion.css'
import '../styles/premium-theme.css'

export default function AppLayout() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    if (hash) {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (target) {
        target.scrollIntoView({ behavior })
        return
      }
    }
    window.scrollTo({ top: 0, behavior })
  }, [pathname, hash])

  return (
    <>
      <SolarIntro />
      <Header />
      <main>
        <div className="route-transition" key={pathname}>
          <Suspense fallback={<div className="container" role="status">Loading page...</div>}>
            <Outlet />
          </Suspense>
        </div>
      </main>
      <BackToTopButton />
      <Footer />
    </>
  )
}
