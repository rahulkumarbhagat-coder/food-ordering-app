import { Link } from 'react-router-dom'
import { Mail, MapPin, Phone } from 'lucide-react'
import Logo from '../ui/Logo'
import SocialIcon from '../ui/SocialIcon'
import { BRAND } from '../../config/brand'
import './footer.scss'

const SOCIALS = [
  { name: 'facebook', label: 'Facebook', href: 'https://www.facebook.com' },
  { name: 'twitter', label: 'Twitter', href: 'https://twitter.com' },
  { name: 'instagram', label: 'Instagram', href: 'https://www.instagram.com' },
  { name: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com' },
]

const COMPANY_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Menu', to: '/#menu' },
  { label: 'How it works', to: '/#how' },
  { label: 'My orders', to: '/myorders' },
]

const Footer = () => (
  <footer className="footer" id="contact">
    <div className="container footer__inner">
      <div className="footer__top">
        <div className="footer__brand">
          <Link to="/" aria-label={`${BRAND.name} home`}>
            <Logo light />
          </Link>
          <p>
            {BRAND.tagline}. Order from a menu crafted with the finest ingredients and we&rsquo;ll bring it hot to your
            door.
          </p>
          <ul className="footer__social">
            {SOCIALS.map((social) => (
              <li key={social.name}>
                <a href={social.href} target="_blank" rel="noopener noreferrer" aria-label={social.label}>
                  <SocialIcon name={social.name} size={20} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <nav className="footer__col" aria-label="Company">
          <h3>Company</h3>
          <ul>
            {COMPANY_LINKS.map((link) => (
              <li key={link.label}>
                <Link to={link.to}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="footer__col">
          <h3>Get in touch</h3>
          <ul>
            <li>
              <a href={`tel:${BRAND.phone.replace(/\s/g, '')}`}>
                <Phone size={17} /> {BRAND.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${BRAND.email}`}>
                <Mail size={17} /> {BRAND.email}
              </a>
            </li>
            <li>
              <span>
                <MapPin size={17} /> Delivering across your city
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer__bottom">
        <p>
          &copy; {new Date().getFullYear()} {BRAND.name}.com. All rights reserved.
        </p>
      </div>
    </div>

    <span className="footer__watermark" aria-hidden="true">
      {BRAND.name}.
    </span>
  </footer>
)

export default Footer
