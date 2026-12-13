import { motion } from 'framer-motion'

/**
 * Fades + lifts its children into view once, the first time they scroll on
 * screen. Vertical movement only: horizontal offsets are what cause sideways
 * scrolling on phones. Reduced-motion users get the content without the
 * movement (handled globally by <MotionConfig reducedMotion="user"> in App).
 */
const Reveal = ({ as = 'div', delay = 0, y = 24, className, children, ...rest }) => {
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      {...rest}
    >
      {children}
    </Tag>
  )
}

export default Reveal
