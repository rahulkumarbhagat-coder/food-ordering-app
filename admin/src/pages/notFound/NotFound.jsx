import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import EmptyState from '../../components/ui/EmptyState'
import useDocumentTitle from '../../hooks/useDocumentTitle'

const NotFound = () => {
  useDocumentTitle('Page not found')
  return (
    <div className="page">
      <EmptyState
        icon={Compass}
        title="That page doesn't exist"
        action={
          <Link to="/orders" className="btn btn--primary">
            Go to orders
          </Link>
        }
      >
        The link may be old or mistyped.
      </EmptyState>
    </div>
  )
}

export default NotFound
