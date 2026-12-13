import './emptyState.scss'

/** Friendly placeholder for empty lists and error states. */
const EmptyState = ({ icon: Icon, title, children, action, tone = 'brand' }) => (
  <div className={`empty empty--${tone}`}>
    {Icon && (
      <span className="empty__icon" aria-hidden="true">
        <Icon size={32} strokeWidth={1.75} />
      </span>
    )}
    <h2 className="empty__title">{title}</h2>
    {children && <p className="empty__text">{children}</p>}
    {action && <div className="empty__action">{action}</div>}
  </div>
)

export default EmptyState
