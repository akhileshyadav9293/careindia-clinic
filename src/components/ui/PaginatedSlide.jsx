import { useEffect, useRef } from 'react';
import { cn } from '@/utils/cn';

/**
 * Wraps paginated table, card, or grid content and slides it horizontally
 * when the active page number changes.
 */
export function PaginatedSlide({ page, children, className = '' }) {
  const prevPageRef = useRef(page);
  const direction =
    page > prevPageRef.current ? 'next' : page < prevPageRef.current ? 'prev' : 'none';

  useEffect(() => {
    prevPageRef.current = page;
  }, [page]);

  const animClass =
    direction === 'next' ? 'page-slide-next' : direction === 'prev' ? 'page-slide-prev' : '';

  return (
    <div className={cn('overflow-x-hidden', className)}>
      <div key={page} className={animClass}>
        {children}
      </div>
    </div>
  );
}
