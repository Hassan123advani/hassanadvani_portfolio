export default function SectionHeading({ title, lead, action, as: H = 'h2' }) {
  return (
    <div className="section-head">
      <div>
        <H className="section-head__title">{title}</H>
        {lead && <p className="section-head__lead">{lead}</p>}
      </div>
      {action && <div className="section-head__action">{action}</div>}
    </div>
  );
}
