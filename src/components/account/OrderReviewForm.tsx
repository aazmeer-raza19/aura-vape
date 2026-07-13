"use client";

import { useState } from "react";
import { StarRating } from "@/components/StarRating";

interface OrderReviewFormProps {
  orderId: string;
  orderNumber: string;
  onSubmitted: () => void;
}

export default function OrderReviewForm({
  orderId,
  orderNumber,
  onSubmitted,
}: OrderReviewFormProps) {
  const [ratingOverall, setRatingOverall] = useState(5);
  const [ratingDelivery, setRatingDelivery] = useState(5);
  const [ratingService, setRatingService] = useState(5);
  const [ratingWebsite, setRatingWebsite] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submitReview = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          ratingOverall,
          ratingDelivery,
          ratingService,
          ratingWebsite,
          comment,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Failed to submit review");
        return;
      }

      onSubmitted();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="order-review-form">
      <div className="order-review-form-head">
        <h3>Rate your experience</h3>
        <p>Order {orderNumber} was delivered. Share your feedback — it will appear on our website.</p>
      </div>

      <div className="order-review-ratings">
        <StarRating label="Overall" value={ratingOverall} onChange={setRatingOverall} />
        <StarRating label="Delivery" value={ratingDelivery} onChange={setRatingDelivery} />
        <StarRating label="Service" value={ratingService} onChange={setRatingService} />
        <StarRating label="Website" value={ratingWebsite} onChange={setRatingWebsite} />
      </div>

      <label className="order-review-comment-label">
        Your review
        <textarea
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          rows={4}
          maxLength={500}
          placeholder="Tell others about product quality, delivery speed, support, and shopping experience..."
          className="order-review-comment"
        />
      </label>

      {error && <p className="order-review-error">{error}</p>}

      <button
        type="button"
        onClick={submitReview}
        disabled={loading}
        className="order-review-submit btn-gold"
      >
        {loading ? "SUBMITTING..." : "SUBMIT REVIEW"}
      </button>
    </div>
  );
}
