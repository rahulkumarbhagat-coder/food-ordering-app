import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import './notFound.scss'

const NotFound = () => {
  useDocumentTitle('Page not found')
  return (
    <section className="notfound">
      <div className="container notfound__inner">
        <p className="notfound__code" aria-hidden="true">
          404
        </p>
        <h1>This page is off the menu</h1>
        <p className="notfound__text">The page you&rsquo;re looking for doesn&rsquo;t exist or has moved. Let&rsquo;s get you back to the good stuff.</p>
        <Link to="/" className="btn btn--primary btn--lg">
          Back to home <ArrowRight size={20} />
        </Link>
      </div>
    </section>
  )
}

export default NotFound
