"use client";

import { Star } from "lucide-react";

interface StarRatingProps {
  value: number;
  onChange?: (value: number) => void;
  size?: "sm" | "md";
  label?: string;
}

export function StarRating({ value, onChange, size = "md", label }: StarRatingProps) {
  const iconSize = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";

  return (
    <div className="star-rating">
      {label && <span className="star-rating-label">{label}</span>}
      <div className="star-rating-stars" role={onChange ? "radiogroup" : undefined} aria-label={label}>
        {[1, 2, 3, 4, 5].map((star) => {
          const active = star <= value;
          const Tag = onChange ? "button" : "span";

          return (
            <Tag
              key={star}
              type={onChange ? "button" : undefined}
              className={`star-rating-star ${active ? "star-rating-star--active" : ""}`}
              onClick={onChange ? () => onChange(star) : undefined}
              aria-label={onChange ? `${star} star${star > 1 ? "s" : ""}` : undefined}
            >
              <Star className={iconSize} fill={active ? "currentColor" : "none"} strokeWidth={1.5} />
            </Tag>
          );
        })}
      </div>
    </div>
  );
}

export function StarRatingDisplay({ value, size = "sm" }: { value: number; size?: "sm" | "md" }) {
  return <StarRating value={Math.round(value)} size={size} />;
}
