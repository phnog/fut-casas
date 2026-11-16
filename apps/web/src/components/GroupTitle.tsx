export function GroupTitle({ name, count }: { name: string; count: string }) {
  return (
    <div className="group-title">
      <span className="group-title__name">{name}</span>
      <span className="group-title__line" aria-hidden="true" />
      <span className="group-title__count">{count}</span>
    </div>
  );
}
