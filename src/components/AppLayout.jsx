import { Suspense, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import BackToTopButton from './BackToTopButton'
import Footer from './Footer'
import Header from './Header'

export default function AppLayout() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' })
        return
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [pathname, hash])

  return (
    <>
      <Header />
      <main>
        <Suspense fallback={<div className="container" role="status">Loading page...</div>}>
          <Outlet />
        </Suspense>
      </main>
      <BackToTopButton />
      <Footer />
    </>
  )
}
