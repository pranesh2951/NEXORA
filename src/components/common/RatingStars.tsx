import { Star } from 'lucide-react';
import { formatNumber } from '@/utils/formatters';

interface RatingStarsProps {
  rating: number;
  reviewCount?: number;
  size?: 'sm' | 'md';
}

export function RatingStars({ rating, reviewCount, size = 'sm' }: RatingStarsProps) {
  const iconClass = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
  const fullStars = Math.floor(rating);
  const hasHalf = rating - fullStars >= 0.4;

  return (
    <div
      className="inline-flex items-center gap-1"
      aria-label={`Rated ${rating.toFixed(1)} out of 5 stars`}
    >
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= fullStars || (star === fullStars + 1 && hasHalf);
          return (
            <Star
              key={star}
              className={`${iconClass} ${
                filled ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-200'
              }`}
            />
          );
        })}
      </div>
      <span className="text-xs font-semibold text-slate-800">{rating.toFixed(1)}</span>
      {typeof reviewCount === 'number' && (
        <span className="text-xs text-slate-500">({formatNumber(reviewCount)})</span>
      )}
    </div>
  );
}
