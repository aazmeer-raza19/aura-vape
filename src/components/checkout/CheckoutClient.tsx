"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Calendar,
  Check,
  Copy,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Truck,
  User,
} from "lucide-react";
import { useCartStore } from "@/lib/cart-store";
import { useAuthStore } from "@/lib/auth-store";
import { formatPrice } from "@/data/products";
import { getPodColorStyle } from "@/lib/pod-colors";
import { formatCartItemLabel } from "@/lib/pod-variants";
import AuthForm from "@/components/auth/AuthForm";
import type { StorePaymentDetails } from "@/lib/store-payment";
import { buildWhatsappPaymentLink } from "@/lib/store-payment";
import type { PaymentMethod } from "@/lib/order-payment-types";

const FREE_DELIVERY_THRESHOLD = 2000;
const DELIVERY_CHARGE = 150;

const deliveryFields = [
  { label: "Full Name", key: "name" as const, type: "text", placeholder: "Enter your full name", Icon: User },
  { label: "Phone", key: "phone" as const, type: "tel", placeholder: "Enter your phone number", Icon: Phone },
  { label: "Age", key: "age" as const, type: "number", placeholder: "Must be 18+", Icon: Calendar },
  { label: "Address", key: "address" as const, type: "text", placeholder: "Enter your address", Icon: MapPin },
  { label: "City", key: "city" as const, type: "text", placeholder: "Enter your city", Icon: Building2 },
];

interface CheckoutClientProps {
  paymentDetails: StorePaymentDetails;
}

interface PlacedOrder {
  id: string;
  orderNumber: string;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: string;
}

export default function CheckoutClient({ paymentDetails }: CheckoutClientProps) {
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore((s) => s.totalPrice());
  const clearCart = useCartStore((s) => s.clearCart);
  const authUser = useAuthStore((s) => s.user);
  const authInitialized = useAuthStore((s) => s.initialized);
  const fetchUser = useAuthStore((s) => s.fetchUser);

  const [form, setForm] = useState({ name: "", phone: "", age: "", address: "", city: "" });
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("BANK_TRANSFER");
  const [placedOrder, setPlacedOrder] = useState<PlacedOrder | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [error, setError] = useState("");
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE;
  const orderTotal = subtotal + deliveryFee;

  const loadUser = async () => {
    await fetchUser();
  };

  useEffect(() => {
    if (!authInitialized) {
      fetchUser();
    }
  }, [authInitialized, fetchUser]);

  useEffect(() => {
    if (authUser) {
      setForm({
        name: authUser.name ?? "",
        phone: authUser.phone ?? "",
        age: authUser.age ? String(authUser.age) : "",
        address: authUser.address ?? "",
        city: authUser.city ?? "",
      });
    }
  }, [authUser]);

  const copyText = async (value: string, field: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2000);
    } catch {
      setError("Could not copy to clipboard");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: form.name,
          customerPhone: form.phone,
          age: Number(form.age),
          address: form.address,
          city: form.city,
          paymentMethod,
          items: items.map((item) => ({
            productId: item.id,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to place order");
        return;
      }

      setPlacedOrder({
        id: data.id,
        orderNumber: data.orderNumber,
        total: data.total,
        paymentMethod: data.paymentMethod,
        paymentStatus: data.paymentStatus,
      });
      clearCart();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleClaimPayment = async () => {
    if (!placedOrder) return;

    setClaiming(true);
    setError("");

    try {
      const res = await fetch(`/api/orders/${placedOrder.id}/claim-payment`, {
        method: "POST",
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Failed to confirm payment");
        return;
      }

      setPlacedOrder((current) =>
        current
          ? { ...current, paymentStatus: data.paymentStatus }
          : current,
      );
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setClaiming(false);
    }
  };

  const whatsappLink = placedOrder
    ? buildWhatsappPaymentLink(paymentDetails, placedOrder.orderNumber, placedOrder.total)
    : buildWhatsappPaymentLink(paymentDetails, "NEW-ORDER", orderTotal);

  if (items.length === 0 && !placedOrder) {
    return (
      <section className="checkout-page flex min-h-screen flex-col items-center justify-center gap-4 px-4 pt-24 sm:pt-28">
        <p className="text-foreground/60">Your cart is empty</p>
        <Link href="/shop" className="btn-gold rounded-md px-6 py-2.5 text-xs tracking-[0.15em]">
          GO TO SHOP
        </Link>
      </section>
    );
  }

  if (placedOrder) {
    const isBankTransfer = placedOrder.paymentMethod === "BANK_TRANSFER";
    const paymentSubmitted =
      placedOrder.paymentStatus === "AWAITING_VERIFICATION" ||
      placedOrder.paymentStatus === "VERIFIED";

    return (
      <section className="checkout-page min-h-screen pb-10 pt-24 sm:pb-14 sm:pt-28">
        <div className="checkout-inner max-w-2xl">
          <h1 className="checkout-title text-center">Order Placed!</h1>
          <p className="mb-6 text-center text-sm text-foreground/60">
            Thank you {form.name}! Your order <strong>{placedOrder.orderNumber}</strong> has been received.
          </p>

          {isBankTransfer ? (
            <div className="checkout-form space-y-4">
              <div className="checkout-card">
                <h2 className="checkout-section-title">BANK TRANSFER DETAILS</h2>
                <div className="checkout-bank-grid">
                  <div className="checkout-bank-row">
                    <span>Account Title</span>
                    <div className="checkout-bank-value">
                      <strong>{paymentDetails.bankAccountTitle}</strong>
                      <button
                        type="button"
                        className="checkout-copy-btn"
                        onClick={() => copyText(paymentDetails.bankAccountTitle, "title")}
                      >
                        <Copy className="h-3.5 w-3.5" />
                        {copiedField === "title" ? "Copied" : "Copy"}
                      </button>
                    </div>
                  </div>
                  <div className="checkout-bank-row">
                    <span>Account Number</span>
                    <div className="checkout-bank-value">
                      <strong>{paymentDetails.bankAccountNumber}</strong>
                      <button
                        type="button"
                        className="checkout-copy-btn"
                        onClick={() => copyText(paymentDetails.bankAccountNumber, "account")}
                      >
                        <Copy className="h-3.5 w-3.5" />
                        {copiedField === "account" ? "Copied" : "Copy"}
                      </button>
                    </div>
                  </div>
                  <div className="checkout-bank-row">
                    <span>Bank</span>
                    <strong>{paymentDetails.bankName}</strong>
                  </div>
                  <div className="checkout-bank-row">
                    <span>Amount</span>
                    <strong>{formatPrice(placedOrder.total)}</strong>
                  </div>
                </div>
              </div>

              <div className="checkout-card">
                <h2 className="checkout-section-title">SEND PAYMENT SCREENSHOT</h2>
                <p className="mb-4 text-sm text-foreground/60">
                  Transfer the exact amount, then send your payment screenshot on WhatsApp to{" "}
                  <strong>{paymentDetails.whatsappDisplay}</strong>.
                </p>
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="checkout-whatsapp-btn"
                >
                  <MessageCircle className="h-4 w-4" />
                  OPEN WHATSAPP
                </a>
              </div>

              {!paymentSubmitted ? (
                <div className="checkout-card">
                  <h2 className="checkout-section-title">PAYMENT CONFIRMATION</h2>
                  <p className="mb-4 text-sm text-foreground/60">
                    After sending the screenshot on WhatsApp, confirm below so the store owner can verify your payment.
                  </p>
                  <button
                    type="button"
                    onClick={handleClaimPayment}
                    disabled={claiming}
                    className="checkout-submit"
                  >
                    <span>
                      {claiming
                        ? "SUBMITTING..."
                        : "I HAVE PAID AND SENT THE SCREENSHOT"}
                    </span>
                    <Check className="h-4 w-4" strokeWidth={2} />
                  </button>
                </div>
              ) : (
                <div className="checkout-card checkout-card--success">
                  <p className="text-sm text-foreground/75">
                    Payment screenshot submitted. The store owner will verify your payment and confirm your order.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <p className="text-center text-sm text-foreground/60">
              We&apos;ll contact you for Cash on Delivery.
            </p>
          )}

          {error && <p className="text-center text-sm text-red-400">{error}</p>}

          <div className="mt-6 text-center">
            <Link href="/account" className="btn-gold inline-block rounded-full px-8 py-3 text-xs tracking-[0.2em]">
              VIEW MY ORDERS
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (!authInitialized) {
    return (
      <section className="checkout-page flex min-h-screen items-center justify-center pt-24">
        <p className="text-foreground/60">Loading checkout...</p>
      </section>
    );
  }

  if (!authUser) {
    return (
      <section className="checkout-page min-h-screen pb-10 pt-24 sm:pb-14 sm:pt-28">
        <div className="checkout-inner max-w-lg">
          <h1 className="checkout-title mb-2">Login Required</h1>
          <p className="mb-6 text-sm text-foreground/55">
            Please login or create an account to place your order and track delivery status.
          </p>
          <AuthForm compact redirectTo="/checkout" onSuccess={loadUser} />
        </div>
      </section>
    );
  }

  return (
    <section className="checkout-page min-h-screen pb-10 sm:pb-14">
      <div className="checkout-banner">
        <Truck className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
        <span>FREE DELIVERY ON ORDERS ABOVE RS. 2000</span>
      </div>

      <div className="checkout-inner">
        <h1 className="checkout-title">Checkout</h1>

        <div className="checkout-trust-bar">
          <div className="checkout-trust-item">
            <Truck className="checkout-trust-icon" strokeWidth={1.5} />
            <span>Fast Delivery</span>
          </div>
          <div className="checkout-trust-item">
            <ShieldCheck className="checkout-trust-icon" strokeWidth={1.5} />
            <span>Secure Payment</span>
          </div>
          <div className="checkout-trust-item">
            <BadgeCheck className="checkout-trust-icon" strokeWidth={1.5} />
            <span>Original Products</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="checkout-form">
          <div className="checkout-card">
            <h2 className="checkout-section-title">DELIVERY DETAILS</h2>

            <div className="checkout-fields">
              {deliveryFields.map(({ label, key, type, placeholder, Icon }) => (
                <div key={key} className="checkout-field">
                  <label htmlFor={`checkout-${key}`} className="checkout-label">
                    {label}
                  </label>
                  <div className="checkout-input-wrap">
                    <input
                      id={`checkout-${key}`}
                      type={type}
                      required
                      min={key === "age" ? 18 : undefined}
                      max={key === "age" ? 120 : undefined}
                      value={form[key]}
                      placeholder={placeholder}
                      onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))}
                      className="checkout-input"
                    />
                    <Icon className="checkout-input-icon" strokeWidth={1.5} aria-hidden />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="checkout-card">
            <h2 className="checkout-section-title">ORDER SUMMARY</h2>

            <ul className="checkout-items">
              {items.map((item) => {
                const { title, color } = formatCartItemLabel(
                  item.name,
                  item.flavor,
                  item.brand,
                );
                const colorStyle = color ? getPodColorStyle(color) : null;

                return (
                <li key={item.slug ?? item.id} className="checkout-item">
                  <div className="checkout-item-thumb">
                    <Image src={item.image} alt={item.name} fill className="object-cover" sizes="56px" />
                  </div>
                  <div className="checkout-item-info">
                    <p className="checkout-item-name">{title}</p>
                    {color && colorStyle && (
                      <p className="cart-item-color cart-item-color--checkout">
                        <span
                          className="cart-item-color-swatch"
                          style={{
                            background: colorStyle.background,
                            boxShadow: `inset 0 0 0 1px ${colorStyle.border}`,
                          }}
                        />
                        <span>{color}</span>
                      </p>
                    )}
                    <p className="checkout-item-qty">Qty: {item.quantity}</p>
                  </div>
                  <p className="checkout-item-price">{formatPrice(item.price * item.quantity)}</p>
                </li>
              );
              })}
            </ul>

            <div className="checkout-totals">
              <div className="checkout-total-row">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="checkout-total-row">
                <span>Delivery Charges</span>
                <span>{deliveryFee === 0 ? "Free" : formatPrice(deliveryFee)}</span>
              </div>
              <div className="checkout-total-row checkout-total-row--final">
                <span>Total</span>
                <span>{formatPrice(orderTotal)}</span>
              </div>
            </div>
          </div>

          <div className="checkout-card">
            <h2 className="checkout-section-title">PAYMENT METHOD</h2>

            <div className="checkout-payment-options">
              <button
                type="button"
                onClick={() => setPaymentMethod("BANK_TRANSFER")}
                className={`checkout-payment-option ${paymentMethod === "BANK_TRANSFER" ? "checkout-payment-option--active" : ""}`}
              >
                <span className="checkout-payment-radio" aria-hidden>
                  {paymentMethod === "BANK_TRANSFER" && (
                    <Check className="h-3 w-3 text-[#0a0a0a]" strokeWidth={3} />
                  )}
                </span>
                <span className="checkout-payment-label">Bank Transfer + WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("COD")}
                className={`checkout-payment-option ${paymentMethod === "COD" ? "checkout-payment-option--active" : ""}`}
              >
                <span className="checkout-payment-radio" aria-hidden>
                  {paymentMethod === "COD" && (
                    <Check className="h-3 w-3 text-[#0a0a0a]" strokeWidth={3} />
                  )}
                </span>
                <span className="checkout-payment-label">Cash on Delivery</span>
              </button>
            </div>

            {paymentMethod === "BANK_TRANSFER" && (
              <div className="checkout-bank-preview">
                <p className="checkout-bank-preview-title">Transfer to this account</p>
                <div className="checkout-bank-grid">
                  <div className="checkout-bank-row">
                    <span>Account Title</span>
                    <strong>{paymentDetails.bankAccountTitle}</strong>
                  </div>
                  <div className="checkout-bank-row">
                    <span>Account Number</span>
                    <strong>{paymentDetails.bankAccountNumber}</strong>
                  </div>
                  <div className="checkout-bank-row">
                    <span>Bank</span>
                    <strong>{paymentDetails.bankName}</strong>
                  </div>
                  <div className="checkout-bank-row">
                    <span>WhatsApp</span>
                    <strong>{paymentDetails.whatsappDisplay}</strong>
                  </div>
                </div>
                <p className="checkout-bank-note">
                  After placing the order, send your payment screenshot on WhatsApp. Stock will be confirmed after the store owner verifies your payment.
                </p>
              </div>
            )}
          </div>

          <button type="submit" disabled={submitting} className="checkout-submit">
            <span>{submitting ? "PLACING ORDER..." : "PLACE ORDER"}</span>
            <ArrowRight className="h-4 w-4" strokeWidth={2} />
          </button>

          {error && <p className="text-center text-sm text-red-400">{error}</p>}

          <p className="checkout-secure">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-gold" strokeWidth={1.5} />
            Your data is 100% secure with us
          </p>
        </form>
      </div>
    </section>
  );
}
