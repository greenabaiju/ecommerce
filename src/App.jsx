import Header from './components/layout/Header'
import BagDrawer from './components/modal/BagDrawer'
import ProductView from './components/modal/ProductView'
import CursorGlow from './components/ui/CursorGlow'
import { useStore } from './context/useStore'
import { useLenis } from './hooks/useLenis'
import AppRoutes from './routes/AppRoutes'

function App() {
  const { activeProduct, isBagOpen } = useStore()
  useLenis(Boolean(activeProduct || isBagOpen))

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#171717]">
      <CursorGlow />
      <Header />
      <AppRoutes />
      <ProductView />
      <BagDrawer />
    </div>
  )
}

export default App
