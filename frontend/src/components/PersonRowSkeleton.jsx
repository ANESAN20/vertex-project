function PersonRowSkeleton() {
  return (
    <article className="person-row person-row-skeleton">
      <div className="skeleton-image" />

      <div className="skeleton-info">
        <div className="skeleton-line skeleton-line-title" />
        <div className="skeleton-line skeleton-line-small" />
      </div>
    </article>
  );
}

export default PersonRowSkeleton;