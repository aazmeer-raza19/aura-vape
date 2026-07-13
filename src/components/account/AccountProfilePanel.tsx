"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import type { AuthUser } from "@/lib/auth-store";
import { getInitials } from "@/lib/user-utils";

interface AccountProfilePanelProps {
  user: AuthUser;
  onUpdated: (user: AuthUser) => void;
}

export default function AccountProfilePanel({ user, onUpdated }: AccountProfilePanelProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: user.name,
    phone: user.phone ?? "",
    age: user.age ? String(user.age) : "",
    address: user.address ?? "",
    city: user.city ?? "",
  });

  useEffect(() => {
    setForm({
      name: user.name,
      phone: user.phone ?? "",
      age: user.age ? String(user.age) : "",
      address: user.address ?? "",
      city: user.city ?? "",
    });
  }, [user]);

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("phone", form.phone);
      formData.append("address", form.address);
      formData.append("city", form.city);
      if (form.age.trim()) formData.append("age", form.age.trim());
      if (avatarFile) formData.append("avatar", avatarFile);

      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to update profile");
        return;
      }

      onUpdated(data.user);
      setAvatarFile(null);
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
      setAvatarPreview(null);
      setSuccess("Profile updated successfully.");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dash-panel">
      <div className="dash-panel-head">
        <div>
          <h1 className="dash-panel-title">Edit Profile</h1>
          <p className="dash-panel-sub">Update your personal details and profile photo.</p>
        </div>
      </div>

      <div className="dash-card">
        {error && <p className="auth-error">{error}</p>}
        {success && <p className="dash-success">{success}</p>}

        <form onSubmit={handleSubmit} className="dash-form">
          <div className="auth-field">
            <label>Profile Photo</label>
            <div className="auth-avatar-picker">
              <div className="auth-avatar-preview">
                {avatarPreview ? (
                  <Image src={avatarPreview} alt="Preview" fill className="object-cover" unoptimized />
                ) : user.avatar ? (
                  <Image
                    src={user.avatar.split("?")[0]}
                    alt={user.name}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  <span className="auth-avatar-initials">
                    {getInitials(form.name || user.name)}
                  </span>
                )}
              </div>
              <label htmlFor="profile-avatar" className="auth-avatar-btn">
                CHANGE PHOTO
              </label>
              <input
                id="profile-avatar"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={handleAvatarChange}
              />
            </div>
          </div>

          <div className="dash-form-grid">
            <div className="auth-field">
              <label htmlFor="profile-name">Full Name</label>
              <input
                id="profile-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              />
            </div>

            <div className="auth-field">
              <label htmlFor="profile-email">Email</label>
              <input id="profile-email" type="email" value={user.email} disabled className="dash-input-disabled" />
            </div>

            <div className="auth-field">
              <label htmlFor="profile-phone">Phone</label>
              <input
                id="profile-phone"
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
              />
            </div>

            <div className="auth-field">
              <label htmlFor="profile-age">Age</label>
              <input
                id="profile-age"
                type="number"
                min={18}
                max={120}
                value={form.age}
                onChange={(e) => setForm((prev) => ({ ...prev, age: e.target.value }))}
              />
            </div>

            <div className="auth-field">
              <label htmlFor="profile-city">City</label>
              <input
                id="profile-city"
                type="text"
                required
                value={form.city}
                onChange={(e) => setForm((prev) => ({ ...prev, city: e.target.value }))}
              />
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="profile-address">Address</label>
            <input
              id="profile-address"
              type="text"
              required
              value={form.address}
              onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
            />
          </div>

          <button type="submit" disabled={loading} className="auth-submit dash-form-submit">
            {loading ? "SAVING..." : "SAVE CHANGES"}
          </button>
        </form>
      </div>
    </div>
  );
}
