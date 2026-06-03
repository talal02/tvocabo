export function SkeletonCard({ className = '' }: { className?: string }) {
  return (
    <div className={`card p-6 ${className}`}>
      <div className="shimmer h-3 w-24 rounded mb-4" />
      <div className="shimmer h-8 w-16 rounded" />
    </div>
  )
}

export function SkeletonRow() {
  return (
    <div className="flex gap-4 items-center py-3 border-b border-border">
      <div className="shimmer h-4 w-48 rounded" />
      <div className="shimmer h-4 w-16 rounded" />
      <div className="shimmer h-4 w-24 rounded ml-auto" />
    </div>
  )
}

export function SkeletonBlock({ h = 'h-32' }: { h?: string }) {
  return <div className={`shimmer ${h} rounded-xl w-full`} />
}
