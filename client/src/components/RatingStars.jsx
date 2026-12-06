import { Star } from 'lucide-react';

export default function RatingStars({ rating = 0, count, size = 'sm' }) {
  const starSize = size === 'lg' ? 'h-5 w-5' : 'h-4 w-4';
  const rounded = Math.round(rating);

  return (
    <div className="inline-flex items-center gap-1">
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((value) => (
          <Star
            key={value}
            className={`${starSize} ${
              value <= rounded ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
            }`}
          />
        ))}
      </div>
      {count !== undefined && (
        <span className="text-xs text-slate-500">
          {count > 0 ? `${rating.toFixed(1)} (${count})` : 'No reviews yet'}
        </span>
      )}
    </div>
  );
}
