"use client";

import { Suspense } from "react";
import UserOrdersDashboard from "./UserOrdersDashboard";

export default function AccountOrdersPanel() {
  return (
    <div className="dash-panel">
      <div className="dash-panel-head">
        <div>
          <h1 className="dash-panel-title">My Orders</h1>
          <p className="dash-panel-sub">Track every order and delivery status.</p>
        </div>
      </div>
      <Suspense fallback={<p className="account-empty">Loading your orders...</p>}>
        <UserOrdersDashboard />
      </Suspense>
    </div>
  );
}
