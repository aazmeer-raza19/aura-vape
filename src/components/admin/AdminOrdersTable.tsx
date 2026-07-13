"use client";

import type { OrderStatus } from "@prisma/client";
import type { PaymentMethod, PaymentStatus } from "@/lib/order-payment-types";
import { paymentStatusLabels } from "@/lib/order-status";

interface AdminOrderRow {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  city: string;
  totalLabel: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  itemCount: number;
  createdAt: string;
}

interface AdminOrdersTableProps {
  orders: AdminOrderRow[];
}

const statuses: OrderStatus[] = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"];

export default function AdminOrdersTable({ orders }: AdminOrdersTableProps) {
  const updateStatus = async (id: string, status: OrderStatus) => {
    await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    window.location.reload();
  };

  const verifyPayment = async (id: string) => {
    await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "verify_payment" }),
    });
    window.location.reload();
  };

  const rejectPayment = async (id: string) => {
    await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "reject_payment" }),
    });
    window.location.reload();
  };

  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Order</th>
            <th>Customer</th>
            <th>City</th>
            <th>Items</th>
            <th>Total</th>
            <th>Payment</th>
            <th>Date</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td>{order.orderNumber}</td>
              <td>
                <p>{order.customerName}</p>
                <p className="text-xs text-white/35">{order.customerPhone}</p>
              </td>
              <td>{order.city}</td>
              <td>{order.itemCount}</td>
              <td>{order.totalLabel}</td>
              <td>
                <p className="text-xs text-white/70">
                  {order.paymentMethod === "BANK_TRANSFER" ? "Bank Transfer" : "COD"}
                </p>
                <p className="text-xs text-gold/80">
                  {paymentStatusLabels[order.paymentStatus]}
                </p>
              </td>
              <td>{order.createdAt}</td>
              <td>
                <select
                  value={order.status}
                  onChange={(e) => updateStatus(order.id, e.target.value as OrderStatus)}
                  className="admin-select"
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </td>
              <td>
                {order.paymentMethod === "BANK_TRANSFER" &&
                order.paymentStatus === "AWAITING_VERIFICATION" ? (
                  <div className="admin-order-actions">
                    <button
                      type="button"
                      className="admin-btn admin-btn--success"
                      onClick={() => verifyPayment(order.id)}
                    >
                      VERIFY
                    </button>
                    <button
                      type="button"
                      className="admin-btn admin-btn--danger"
                      onClick={() => rejectPayment(order.id)}
                    >
                      REJECT
                    </button>
                  </div>
                ) : (
                  <span className="text-xs text-white/30">—</span>
                )}
              </td>
            </tr>
          ))}
          {orders.length === 0 && (
            <tr>
              <td colSpan={9} className="text-white/40">
                No orders yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
