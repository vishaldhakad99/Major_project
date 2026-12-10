export function SkeletonBox({ className = 'h-6 w-full' }) {
  return <div className={`kb-skeleton rounded-xl ${className}`} />;
}

export function CardSkeleton({ lines = 3 }) {
  return (
    <div className="kb-card p-5 space-y-3">
      <SkeletonBox className="h-4 w-1/3" />
      <SkeletonBox className="h-8 w-1/2" />
      {Array.from({ length: lines }).map((_, idx) => (
        <SkeletonBox key={idx} className="h-3.5 w-full" />
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="kb-card p-5 space-y-3">
      <SkeletonBox className="h-5 w-48" />
      <div className="space-y-2.5 pt-2">
        {Array.from({ length: rows }).map((_, i) => (
          <SkeletonBox key={i} className="h-12 w-full" />
        ))}
      </div>
    </div>
  );
}
