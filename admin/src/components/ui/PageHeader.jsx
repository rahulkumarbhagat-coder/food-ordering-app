/** Eyebrow + title (+ count) + intro on the left, actions on the right. */
const PageHeader = ({ eyebrow, title, count, children, actions }) => (
  <header className="page-head">
    <div className="page-head__text">
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h1>
        {title}
        {count != null && <span className="count">{count}</span>}
      </h1>
      {children && <p>{children}</p>}
    </div>
    {actions && <div className="page-head__actions">{actions}</div>}
  </header>
)

export default PageHeader
