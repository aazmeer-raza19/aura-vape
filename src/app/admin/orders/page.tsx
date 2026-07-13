import { redirect } from "next/navigation";
import { requireAdminSession } from "@/lib/auth";
import { getAllOrders } from "@/lib/db/orders";
import AdminShell from "@/components/admin/AdminShell";
import AdminOrdersTable from "@/components/admin/AdminOrdersTable";
import { formatPrice } from "@/lib/format";

export default async function AdminOrdersPage() {
  const user = await requireAdminSession();
  if (!user) redirect("/admin/login");

  const orders = await getAllOrders();

  const serialized = orders.map((order) => ({
    id: order.id,
    orderNumber: order.orderNumber,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    city: order.city,
    totalLabel: formatPrice(order.total),
    status: order.status,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    itemCount: order.items.length,
    createdAt: order.createdAt.toLocaleString("en-PK"),
  }));

  return (
    <AdminShell userName={user.name}>
      <div className="admin-card">
        <div className="mb-4">
          <h2 className="text-sm tracking-[0.12em] text-white/70">ALL ORDERS</h2>
          <p className="mt-1 text-sm text-white/40">{orders.length} orders total</p>
        </div>
        <AdminOrdersTable orders={serialized} />
      </div>
    </AdminShell>
  );
}
