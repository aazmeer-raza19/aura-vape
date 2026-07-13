import { StarRatingDisplay } from "@/components/StarRating";

export interface PublicReview {
  id: string;
  customerName: string;
  ratingOverall: number;
  ratingDelivery: number;
  ratingService: number;
  ratingWebsite: number;
  comment: string | null;
  createdAt: Date;
}

interface CustomerReviewsSectionProps {
  reviews: PublicReview[];
}

function formatReviewDate(value: Date) {
  return new Intl.DateTimeFormat("en-PK", {
    month: "short",
    year: "numeric",
  }).format(value);
}

export default function CustomerReviewsSection({ reviews }: CustomerReviewsSectionProps) {
  if (reviews.length === 0) return null;

  const average =
    reviews.reduce((sum, review) => sum + review.ratingOverall, 0) / reviews.length;

  return (
    <section className="reviews-section section-pad border-t border-gold/10">
      <div className="container-main">
        <div className="reviews-head">
          <div>
            <p className="reviews-eyebrow">Customer Reviews</p>
            <h2 className="reviews-title">WHAT OUR CUSTOMERS SAY</h2>
          </div>
          <div className="reviews-summary">
            <StarRatingDisplay value={average} size="md" />
            <p>
              {average.toFixed(1)} / 5 · {reviews.length} review{reviews.length === 1 ? "" : "s"}
            </p>
          </div>
        </div>

        <div className="reviews-grid">
          {reviews.map((review) => (
            <article key={review.id} className="review-card">
              <div className="review-card-top">
                <div>
                  <h3 className="review-card-name">{review.customerName}</h3>
                  <p className="review-card-date">{formatReviewDate(review.createdAt)}</p>
                </div>
                <StarRatingDisplay value={review.ratingOverall} />
              </div>

              {review.comment && <p className="review-card-comment">{review.comment}</p>}

              <div className="review-card-tags">
                <span>Delivery {review.ratingDelivery}/5</span>
                <span>Service {review.ratingService}/5</span>
                <span>Website {review.ratingWebsite}/5</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
