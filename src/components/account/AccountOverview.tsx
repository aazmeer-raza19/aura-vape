"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Clock3, Package, Wallet } from "lucide-react";
import { formatPrice } from "@/data/products";
import { orderStatusLabels } from "@/lib/order-status";
import type { OrderStatus } from "@prisma/client";

interface UserOrder {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  total: number;
  createdAt: string;
}

interface AccountOverviewProps {
  onViewOrders: () => void;
}

export default function AccountOverview({ onViewOrders }: AccountOverviewProps) {
  const [orders, setOrders] = useState<UserOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/user/orders")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setOrders(data);
      })
      .finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => {
    const pending = orders.filter((o) => o.status === "PENDING" || o.status === "CONFIRMED").length;
    const totalSpent = orders.reduce((sum, order) => sum + order.total, 0);
    return {
      totalOrders: orders.length,
      pending,
      totalSpent,
      recent: orders.slice(0, 3),
    };
  }, [orders]);

  if (loading) {
    return <p className="account-empty">Loading dashboard...</p>;
  }

  return (
    <div className="dash-panel">
      <div className="dash-panel-head">
        <div>
          <h1 className="dash-panel-title">Dashboard Overview</h1>
          <p className="dash-panel-sub">Track your orders and account activity.</p>
        </div>
      </div>

      <div className="dash-stats">
        <div className="dash-stat-card">
          <Package className="dash-stat-icon" strokeWidth={1.5} />
          <p className="dash-stat-value">{stats.totalOrders}</p>
          <p className="dash-stat-label">Total Orders</p>
        </div>
        <div className="dash-stat-card">
          <Clock3 className="dash-stat-icon" strokeWidth={1.5} />
          <p className="dash-stat-value">{stats.pending}</p>
          <p className="dash-stat-label">In Progress</p>
        </div>
        <div className="dash-stat-card">
          <Wallet className="dash-stat-icon" strokeWidth={1.5} />
          <p className="dash-stat-value">{formatPrice(stats.totalSpent)}</p>
          <p className="dash-stat-label">Total Spent</p>
        </div>
      </div>

      <div className="dash-card">
        <div className="dash-card-head">
          <h2>Recent Orders</h2>
          <button type="button" className="dash-link-btn" onClick={onViewOrders}>
            View All
          </button>
        </div>

        {stats.recent.length === 0 ? (
          <div className="account-empty">
            <p>No orders yet.</p>
            <Link href="/shop" className="btn-gold mt-4 inline-block rounded-full px-6 py-2.5 text-xs tracking-[0.15em]">
              START SHOPPING
            </Link>
          </div>
        ) : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {stats.recent.map((order) => (
                  <tr key={order.id}>
                    <td>{order.orderNumber}</td>
                    <td>{new Date(order.createdAt).toLocaleDateString("en-PK")}</td>
                    <td>
                      <span className="account-status">{orderStatusLabels[order.status]}</span>
                    </td>
                    <td>{formatPrice(order.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
