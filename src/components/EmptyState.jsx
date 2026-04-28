export default function EmptyState({ title, description }) {
  return (
    <div className="card centered muted">
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}
