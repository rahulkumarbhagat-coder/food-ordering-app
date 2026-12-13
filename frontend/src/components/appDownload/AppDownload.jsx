import { Smartphone } from 'lucide-react'
import { assets, menu_list } from '../../assets/frontend_assets/assets'
import { BRAND } from '../../config/brand'
import Reveal from '../ui/Reveal'
import './appDownload.scss'

// Three dishes from the category images, floated around the banner.
const BUBBLES = [menu_list[5], menu_list[1], menu_list[2]]

const AppDownload = () => (
  <section className="section appdl-section" id="app" aria-labelledby="app-title">
    <div className="container">
      <Reveal className="appdl">
        <div className="appdl__copy">
          <span className="appdl__eyebrow">
            <Smartphone size={16} /> Mobile app
          </span>
          <h2 id="app-title">
            Better with the <span className="appdl__brand">{BRAND.name}</span> app
          </h2>
          <p>For a better experience, download the app. Order faster and keep every craving one tap away.</p>
          <div className="appdl__stores">
            <img src={assets.play_store} alt="Get it on Google Play" width="180" height="60" loading="lazy" />
            <img src={assets.app_store} alt="Download on the App Store" width="180" height="60" loading="lazy" />
          </div>
        </div>

        <div className="appdl__visual" aria-hidden="true">
          <span className="appdl__ring appdl__ring--a" />
          <span className="appdl__ring appdl__ring--b" />
          {BUBBLES.map((item, index) => (
            <img
              key={item.menu_name}
              className={`appdl__bubble appdl__bubble--${index + 1}`}
              src={item.menu_image}
              alt=""
              width="140"
              height="140"
              loading="lazy"
            />
          ))}
        </div>
      </Reveal>
    </div>
  </section>
)

export default AppDownload
