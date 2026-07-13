import { redirect } from "next/navigation";
import Link from "next/link";
import { requireAdminSession } from "@/lib/auth";
import { getOrderStats } from "@/lib/db/orders";
import { prisma } from "@/lib/prisma";
import AdminShell from "@/components/admin/AdminShell";
import { formatPrice } from "@/lib/format";

export default async function AdminDashboardPage() {
  const user = await requireAdminSession();
  if (!user) redirect("/admin/login");

  const [stats, productCount, userCount, recentOrders] = await Promise.all([
    getOrderStats(),
    prisma.product.count(),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: { items: true },
    }),
  ]);

  return (
    <AdminShell userName={user.name}>
      <div className="admin-stats">
        <div className="admin-card">
          <p className="admin-stat-value">{stats.total}</p>
          <p className="admin-stat-label">TOTAL ORDERS</p>
        </div>
        <div className="admin-card">
          <p className="admin-stat-value">{stats.pending}</p>
          <p className="admin-stat-label">PENDING ORDERS</p>
        </div>
        <div className="admin-card">
          <p className="admin-stat-value">{stats.awaitingPayment}</p>
          <p className="admin-stat-label">AWAITING PAYMENT</p>
        </div>
        <div className="admin-card">
          <p className="admin-stat-value">{productCount}</p>
          <p className="admin-stat-label">PRODUCTS</p>
        </div>
        <div className="admin-card">
          <p className="admin-stat-value">{userCount}</p>
          <p className="admin-stat-label">REGISTERED USERS</p>
        </div>
        <div className="admin-card">
          <p className="admin-stat-value">{formatPrice(stats.revenue)}</p>
          <p className="admin-stat-label">TOTAL REVENUE</p>
        </div>
      </div>

      <div className="admin-card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm tracking-[0.12em] text-white/70">RECENT ORDERS</h2>
          <Link href="/admin/orders" className="admin-btn">
            VIEW ALL
          </Link>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order.id}>
                  <td>{order.orderNumber}</td>
                  <td>{order.customerName}</td>
                  <td>{formatPrice(order.total)}</td>
                  <td>
                    <span className="admin-badge">{order.status}</span>
                  </td>
                </tr>
              ))}
              {recentOrders.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-white/40">
                    No orders yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
