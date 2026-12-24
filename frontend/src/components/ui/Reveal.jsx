/** Plain wrapper. Content is always visible: sections no longer fade in on scroll. */
export default function Reveal({ as: Tag = 'div', className = '', delay: _delay, children, ...rest }) {
  return (
    <Tag className={className || undefined} {...rest}>
      {children}
    </Tag>
  );
}
