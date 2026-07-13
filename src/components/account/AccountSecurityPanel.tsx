"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { useAuthStore } from "@/lib/auth-store";

export default function AccountSecurityPanel() {
  const router = useRouter();
  const logout = useAuthStore((s) => s.logout);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [deletePassword, setDeletePassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordLoading(true);
    setPasswordError("");
    setPasswordSuccess("");

    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(passwordForm),
      });

      const data = await res.json();
      if (!res.ok) {
        setPasswordError(data.error ?? "Failed to change password");
        return;
      }

      setPasswordSuccess("Password changed successfully.");
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch {
      setPasswordError("Something went wrong. Please try again.");
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmDelete) {
      setDeleteError("Please confirm that you want to delete your account.");
      return;
    }

    setDeleteLoading(true);
    setDeleteError("");

    try {
      const res = await fetch("/api/auth/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: deletePassword }),
      });

      const data = await res.json();
      if (!res.ok) {
        setDeleteError(data.error ?? "Failed to delete account");
        return;
      }

      await logout();
      router.push("/");
      router.refresh();
    } catch {
      setDeleteError("Something went wrong. Please try again.");
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="dash-panel">
      <div className="dash-panel-head">
        <div>
          <h1 className="dash-panel-title">Security</h1>
          <p className="dash-panel-sub">Manage your password and account access.</p>
        </div>
      </div>

      <div className="dash-card">
        <h2 className="dash-card-title">Change Password</h2>
        {passwordError && <p className="auth-error">{passwordError}</p>}
        {passwordSuccess && <p className="dash-success">{passwordSuccess}</p>}

        <form onSubmit={handleChangePassword} className="dash-form">
          <div className="auth-field">
            <label htmlFor="current-password">Current Password</label>
            <input
              id="current-password"
              type="password"
              required
              value={passwordForm.currentPassword}
              onChange={(e) =>
                setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))
              }
            />
          </div>

          <div className="dash-form-grid">
            <div className="auth-field">
              <label htmlFor="new-password">New Password</label>
              <input
                id="new-password"
                type="password"
                required
                minLength={6}
                value={passwordForm.newPassword}
                onChange={(e) =>
                  setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))
                }
              />
            </div>

            <div className="auth-field">
              <label htmlFor="confirm-password">Confirm New Password</label>
              <input
                id="confirm-password"
                type="password"
                required
                minLength={6}
                value={passwordForm.confirmPassword}
                onChange={(e) =>
                  setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }))
                }
              />
            </div>
          </div>

          <button type="submit" disabled={passwordLoading} className="auth-submit dash-form-submit">
            {passwordLoading ? "UPDATING..." : "UPDATE PASSWORD"}
          </button>
        </form>
      </div>

      <div className="dash-card dash-card--danger">
        <div className="dash-danger-head">
          <AlertTriangle className="h-5 w-5 text-red-400" strokeWidth={1.5} />
          <div>
            <h2 className="dash-card-title text-red-300">Delete Account</h2>
            <p className="dash-panel-sub">
              This will permanently delete your account and all associated orders.
            </p>
          </div>
        </div>

        {deleteError && <p className="auth-error">{deleteError}</p>}

        <form onSubmit={handleDeleteAccount} className="dash-form">
          <label className="dash-check">
            <input
              type="checkbox"
              checked={confirmDelete}
              onChange={(e) => setConfirmDelete(e.target.checked)}
            />
            <span>I understand this action cannot be undone.</span>
          </label>

          <div className="auth-field">
            <label htmlFor="delete-password">Enter Password to Confirm</label>
            <input
              id="delete-password"
              type="password"
              required
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
            />
          </div>

          <button type="submit" disabled={deleteLoading} className="dash-danger-btn">
            {deleteLoading ? "DELETING..." : "DELETE MY ACCOUNT"}
          </button>
        </form>
      </div>
    </div>
  );
}
