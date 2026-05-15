export default function SkeletonCard({ count = 6 }) {
  return (
    <div className="scroll-row no-scrollbar" style={{ paddingLeft: 2 }}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} style={{ width: 180, minWidth: 180 }}>
          <div style={{
            borderRadius: 12,
            overflow: 'hidden',
            border: '1px solid var(--color-border)',
          }}>
            <div className="skeleton" style={{ height: 270, borderRadius: 0 }} />
            <div style={{ padding: '12px' }}>
              <div className="skeleton" style={{ height: 16, width: '80%', marginBottom: 8 }} />
              <div className="skeleton" style={{ height: 12, width: '40%' }} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkeletonHero() {
  return (
    <div className="skeleton" style={{
      width: '100%',
      height: 'clamp(400px, 60vh, 600px)',
      borderRadius: 16,
      marginBottom: 40,
    }} />
  );
}

export function SkeletonRow() {
  return (
    <div style={{ marginBottom: 40 }}>
      <div className="skeleton" style={{ height: 28, width: 200, marginBottom: 16, borderRadius: 6 }} />
      <SkeletonCard />
    </div>
  );
}
