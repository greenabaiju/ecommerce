import Footer from '../components/layout/Footer'
import ExplodedShoe from '../components/sections/ExplodedShoe'
import HeroRing from '../components/sections/HeroRing'
import Manifesto from '../components/sections/Manifesto'
import NextDropTorch from '../components/sections/NextDropTorch'
import ShoeRingCarousel from '../components/sections/ShoeRingCarousel'
import ShopWall from '../components/sections/ShopWall'
import StreetLookbook from '../components/sections/StreetLookbook'

function Home() {
  return (
    <main className="relative w-full bg-[#FFFFFF] text-[#171717]">
      <HeroRing />
      <ShoeRingCarousel />
      <Manifesto />
      <StreetLookbook />
      <ExplodedShoe />
      <NextDropTorch />
      <ShopWall />
      <Footer />
    </main>
  )
}

export default Home
