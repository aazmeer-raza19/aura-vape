"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { formatPrice } from "@/data/products";
import { getOrderStepIndex, orderStatusLabels, orderStatusSteps, paymentStatusLabels } from "@/lib/order-status";
import type { OrderStatus } from "@prisma/client";
import type { PaymentMethod, PaymentStatus } from "@/lib/order-payment-types";
import OrderReviewForm from "./OrderReviewForm";

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

interface OrderReview {
  id: string;
  ratingOverall: number;
  createdAt: string;
}

interface UserOrder {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  total: number;
  createdAt: string;
  address: string;
  city: string;
  items: OrderItem[];
  review: OrderReview | null;
}

export default function UserOrdersDashboard() {
  const searchParams = useSearchParams();
  const highlightReviewOrderId = searchParams.get("review");
  const [orders, setOrders] = useState<UserOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const loadOrders = () => {
    setLoading(true);
    fetch("/api/user/orders")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setOrders(data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const claimPayment = async (orderId: string) => {
    setClaimingId(orderId);
    setError("");

    try {
      const res = await fetch(`/api/orders/${orderId}/claim-payment`, { method: "POST" });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Failed to confirm payment");
        return;
      }

      setOrders((current) =>
        current.map((order) =>
          order.id === orderId
            ? { ...order, paymentStatus: data.paymentStatus }
            : order,
        ),
      );
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setClaimingId(null);
    }
  };

  if (loading) {
    return <p className="account-empty">Loading your orders...</p>;
  }

  if (orders.length === 0) {
    return (
      <div className="account-empty">
        <p>You have not placed any orders yet.</p>
        <Link href="/shop" className="btn-gold mt-4 inline-block rounded-full px-6 py-2.5 text-xs tracking-[0.15em]">
          START SHOPPING
        </Link>
      </div>
    );
  }

  return (
    <div className="account-orders">
      {error && <p className="mb-4 text-sm text-red-400">{error}</p>}

      {orders.map((order) => {
        const stepIndex = getOrderStepIndex(order.status);
        const canClaimPayment =
          order.paymentMethod === "BANK_TRANSFER" &&
          order.paymentStatus === "AWAITING_PAYMENT";
        const canReview = order.status === "DELIVERED" && !order.review;
        const isHighlighted = highlightReviewOrderId === order.id;

        return (
          <article
            key={order.id}
            className={`account-order-card ${isHighlighted ? "account-order-card--highlight" : ""}`}
          >
            <div className="account-order-head">
              <div>
                <p className="account-order-number">{order.orderNumber}</p>
                <p className="account-order-date">
                  {new Date(order.createdAt).toLocaleString("en-PK")}
                </p>
              </div>
              <div className="account-order-badges">
                <span className={`account-status account-status--${order.status.toLowerCase()}`}>
                  {orderStatusLabels[order.status]}
                </span>
                <span className="account-payment-status">
                  {paymentStatusLabels[order.paymentStatus]}
                </span>
              </div>
            </div>

            {order.status !== "CANCELLED" && order.paymentStatus === "VERIFIED" && (
              <div className="account-order-track">
                {orderStatusSteps.map((step, index) => (
                  <div
                    key={step}
                    className={`account-track-step ${index <= stepIndex ? "account-track-step--done" : ""}`}
                  >
                    <span className="account-track-dot" />
                    <span className="account-track-label">{orderStatusLabels[step]}</span>
                  </div>
                ))}
              </div>
            )}

            {canClaimPayment && (
              <button
                type="button"
                onClick={() => claimPayment(order.id)}
                disabled={claimingId === order.id}
                className="account-claim-payment-btn"
              >
                {claimingId === order.id
                  ? "SUBMITTING..."
                  : "I HAVE PAID AND SENT THE SCREENSHOT"}
              </button>
            )}

            {canReview && (
              <OrderReviewForm
                orderId={order.id}
                orderNumber={order.orderNumber}
                onSubmitted={loadOrders}
              />
            )}

            {order.review && (
              <p className="order-review-thanks">
                Thank you! Your review is live on our homepage.
              </p>
            )}

            <ul className="account-order-items">
              {order.items.map((item) => (
                <li key={item.id}>
                  <span>{item.name}</span>
                  <span>
                    x{item.quantity} · {formatPrice(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="account-order-foot">
              <span>
                {order.city} · {order.address}
              </span>
              <strong>{formatPrice(order.total)}</strong>
            </div>
          </article>
        );
      })}
    </div>
  );
}
