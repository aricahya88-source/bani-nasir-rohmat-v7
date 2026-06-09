export function StatCard({
  label,
  value,
  note,
  icon
}: {
  label: string;
  value: string | number;
  note?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <span>{label}</span>
        {icon ? <span className="stat-icon" aria-hidden="true">{icon}</span> : null}
      </div>
      <strong>{value}</strong>
      {note ? <small>{note}</small> : null}
    </div>
  );
}
