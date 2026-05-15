import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import MediaCard from './MediaCard';

export default function ContentRow({ title, items = [], mediaType = 'movie', icon = null }) {
  const scrollRef = useRef(null);
  const [showLeft, setShowLeft] = useState(false);
  const [showRight, setShowRight] = useState(true);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    setShowLeft(el.scrollLeft > 10);
    setShowRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 10);
  };

  const scroll = (direction) => {
    const el = scrollRef.current;
    if (!el) return;
    const amount = el.clientWidth * 0.8;
    el.scrollBy({ left: direction === 'left' ? -amount : amount, behavior: 'smooth' });
  };

  if (!items || items.length === 0) return null;

  return (
    <section style={{ marginBottom: 40 }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 16,
        paddingRight: 8,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {icon && <span style={{ color: 'var(--color-gold)' }}>{icon}</span>}
          <h2 style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 22,
            fontWeight: 700,
            color: 'var(--color-text-primary)',
            transition: 'color 0.3s ease',
            cursor: 'default',
          }}
            onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-gold)'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-text-primary)'}
          >
            {title}
          </h2>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {showLeft && (
            <button
              onClick={() => scroll('left')}
              style={{
                width: 36, height: 36, borderRadius: '50%',
                background: 'var(--color-bg-card)',
                border: '1px solid var(--color-border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', color: 'var(--color-text-primary)',
                transition: 'all 0.2s ease',
              }}
            >
              <ChevronLeft size={18} />
            </button>
          )}
          {showRight && (
            <button
              onClick={() => scroll('right')}
              style={{
                width: 36, height: 36, borderRadius: '50%',
                background: 'var(--color-bg-card)',
                border: '1px solid var(--color-border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', color: 'var(--color-text-primary)',
                transition: 'all 0.2s ease',
              }}
            >
              <ChevronRight size={18} />
            </button>
          )}
        </div>
      </div>
      {/* Scroll Row */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="scroll-row no-scrollbar"
        style={{ paddingLeft: 2 }}
      >
        {items.map((item, i) => (
          <div key={item.id || i} style={{ width: 180, minWidth: 180 }}>
            <MediaCard item={item} mediaType={mediaType} index={i} />
          </div>
        ))}
      </div>
    </section>
  );
}
