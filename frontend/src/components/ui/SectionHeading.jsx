import Reveal from './Reveal.jsx';

export default function SectionHeading({ title, lead, action, as: H = 'h2' }) {
  return (
    <div className="section-head">
      <div>
        <Reveal as={H} kind="title" className="section-head__title">
          {title}
        </Reveal>
        {lead && (
          <Reveal as="p" className="section-head__lead" delay={120}>
            {lead}
          </Reveal>
        )}
      </div>
      {action && <div className="section-head__action">{action}</div>}
    </div>
  );
}
