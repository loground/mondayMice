import { useEffect, useRef, useState } from 'react'
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { HomePage } from './pages/HomePage'
import { MmicePage } from './pages/MmicePage'
import { PatsanyPage } from './pages/PatsanyPage'
import { ShopPage } from './pages/ShopPage'
import './App.css'

const ROUTE_TRANSITION_MS = 680

function App() {
  const navigate = useNavigate()
  const [routeTransitionActive, setRouteTransitionActive] = useState(false)
  const navigateTimerRef = useRef(0)
  const finishTimerRef = useRef(0)

  const startRouteTransition = (targetPath, routeState = null) => {
    if (!targetPath || routeTransitionActive) return

    window.clearTimeout(navigateTimerRef.current)
    window.clearTimeout(finishTimerRef.current)

    setRouteTransitionActive(true)

    const isBackToHome = targetPath === '/'
    if (isBackToHome) {
      navigate(targetPath, routeState ? { state: routeState } : undefined)
    } else {
      navigateTimerRef.current = window.setTimeout(() => {
        navigate(targetPath, routeState ? { state: routeState } : undefined)
      }, ROUTE_TRANSITION_MS)
    }

    if (targetPath === '/shop') return

    finishTimerRef.current = window.setTimeout(() => {
      setRouteTransitionActive(false)
    }, ROUTE_TRANSITION_MS)
  }

  useEffect(() => {
    const handleShopReady = () => {
      setRouteTransitionActive(false)
    }
    window.addEventListener('shop-model-ready', handleShopReady)
    return () => {
      window.removeEventListener('shop-model-ready', handleShopReady)
      window.clearTimeout(navigateTimerRef.current)
      window.clearTimeout(finishTimerRef.current)
    }
  }, [])

  return (
    <>
      <Routes>
        <Route
          path="/"
          element={
            <HomePage
              key="home"
              onOpenGallery={() => startRouteTransition('/gallery')}
              onOpenMmice={startRouteTransition}
              onOpenShop={() => startRouteTransition('/shop')}
            />
          }
        />
        <Route
          path="/gallery"
          element={
            <HomePage
              key="gallery"
              galleryOpen
              onCloseGallery={() => startRouteTransition('/')}
              onOpenMmice={startRouteTransition}
              onOpenShop={() => startRouteTransition('/shop')}
            />
          }
        />
        <Route path="/galeria" element={<Navigate to="/gallery" replace />} />
        <Route path="/warmupbeforeburial" element={<MmicePage onBack={() => navigate('/gallery')} />} />
        <Route path="/mmice" element={<MmicePage variant="magatour" onBack={() => navigate('/gallery')} />} />
        <Route path="/otem" element={<MmicePage variant="otem" onBack={() => navigate('/gallery')} />} />
        <Route path="/patsany-menya-ne-khvatit" element={<PatsanyPage onBack={() => navigate('/gallery')} />} />
        <Route path="/shop" element={<ShopPage onBack={() => startRouteTransition('/', { fromShop: true })} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {routeTransitionActive ? (
        <div className="sprite-transition-overlay" aria-hidden="true" />
      ) : null}
    </>
  )
}

export default App
