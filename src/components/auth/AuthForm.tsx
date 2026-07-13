"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/auth-store";
import { getInitials } from "@/lib/user-utils";

interface AuthFormProps {
  redirectTo?: string;
  onSuccess?: () => void;
  compact?: boolean;
}

export default function AuthForm({
  redirectTo = "/account",
  onSuccess,
  compact = false,
}: AuthFormProps) {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const fetchUser = useAuthStore((s) => s.fetchUser);
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    age: "",
    city: "",
    address: "",
  });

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

    try {
      if (mode === "signup") {
        if (!avatarFile) {
          setError("Profile photo is required");
          return;
        }

        const formData = new FormData();
        formData.append("name", form.name);
        formData.append("email", form.email);
        formData.append("phone", form.phone);
        formData.append("password", form.password);
        formData.append("avatar", avatarFile);
        if (form.age.trim()) formData.append("age", form.age.trim());
        if (form.city.trim()) formData.append("city", form.city.trim());
        if (form.address.trim()) formData.append("address", form.address.trim());

        const res = await fetch("/api/auth/register", {
          method: "POST",
          body: formData,
        });

        const data = await res.json();
        if (!res.ok) {
          setError(data.error ?? "Something went wrong");
          return;
        }

        setUser(data.user);
        await fetchUser();

        if (onSuccess) {
          onSuccess();
        } else {
          router.push(redirectTo);
          router.refresh();
        }
        return;
      }

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, password: form.password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong");
        return;
      }

      if (data.role === "ADMIN") {
        setUser(null);
        await fetchUser();
        router.push(data.redirectTo ?? "/admin");
        router.refresh();
        return;
      }

      setUser(data.user);
      await fetchUser();

      if (onSuccess) {
        onSuccess();
      } else {
        router.push(redirectTo);
        router.refresh();
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={compact ? "" : "auth-card"}>
      {!compact && (
        <>
          <h1 className="auth-title">{mode === "login" ? "Welcome Back" : "Create Account"}</h1>
          <p className="auth-subtitle">
            {mode === "login"
              ? "Login to place orders and track delivery status."
              : "Sign up to order and track your purchases."}
          </p>
        </>
      )}

      <div className="auth-tabs">
        <button
          type="button"
          className={`auth-tab ${mode === "login" ? "auth-tab--active" : ""}`}
          onClick={() => setMode("login")}
        >
          LOGIN
        </button>
        <button
          type="button"
          className={`auth-tab ${mode === "signup" ? "auth-tab--active" : ""}`}
          onClick={() => setMode("signup")}
        >
          SIGN UP
        </button>
      </div>

      {error && <p className="auth-error">{error}</p>}

      <form onSubmit={handleSubmit} className="auth-form">
        {mode === "signup" && (
          <>
            <div className="auth-field">
              <label htmlFor="auth-avatar">Profile Photo</label>
              <div className="auth-avatar-picker">
                <div className="auth-avatar-preview">
                  {avatarPreview ? (
                    <Image
                      src={avatarPreview}
                      alt="Profile preview"
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <span className="auth-avatar-initials">
                      {getInitials(form.name || "User")}
                    </span>
                  )}
                </div>
                <label htmlFor="auth-avatar" className="auth-avatar-btn">
                  {avatarPreview ? "CHANGE PHOTO" : "UPLOAD PHOTO"}
                </label>
                <input
                  id="auth-avatar"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  required
                  className="sr-only"
                  onChange={handleAvatarChange}
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="auth-name">Full Name</label>
              <input
                id="auth-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div className="auth-field">
              <label htmlFor="auth-phone">Phone</label>
              <input
                id="auth-phone"
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
              />
            </div>

            <div className="auth-field">
              <label htmlFor="auth-age">
                Age <span className="auth-optional">(optional)</span>
              </label>
              <input
                id="auth-age"
                type="number"
                min={18}
                max={120}
                placeholder="18+"
                value={form.age}
                onChange={(e) => setForm((prev) => ({ ...prev, age: e.target.value }))}
              />
            </div>

            <div className="auth-field">
              <label htmlFor="auth-city">
                City <span className="auth-optional">(optional)</span>
              </label>
              <input
                id="auth-city"
                type="text"
                placeholder="Karachi"
                value={form.city}
                onChange={(e) => setForm((prev) => ({ ...prev, city: e.target.value }))}
              />
            </div>

            <div className="auth-field">
              <label htmlFor="auth-address">
                Address <span className="auth-optional">(optional)</span>
              </label>
              <input
                id="auth-address"
                type="text"
                placeholder="House no, street, area"
                value={form.address}
                onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
              />
            </div>
          </>
        )}

        <div className="auth-field">
          <label htmlFor="auth-email">Email</label>
          <input
            id="auth-email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
          />
        </div>

        <div className="auth-field">
          <label htmlFor="auth-password">Password</label>
          <input
            id="auth-password"
            type="password"
            required
            minLength={6}
            value={form.password}
            onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
          />
        </div>

        <button type="submit" disabled={loading} className="auth-submit">
          {loading
            ? "PLEASE WAIT..."
            : mode === "login"
              ? "LOGIN"
              : "CREATE ACCOUNT"}
        </button>
      </form>
    </div>
  );
}
