"use client";

import Image from "next/image";
import { getInitials } from "@/lib/user-utils";

interface UserAvatarProps {
  name: string;
  avatar?: string | null;
  size?: "sm" | "md";
}

export default function UserAvatar({ name, avatar, size = "md" }: UserAvatarProps) {
  const sizeClass = size === "sm" ? "user-avatar--sm" : "user-avatar--md";

  if (avatar) {
    const avatarSrc = avatar.split("?")[0];
    return (
      <span className={`user-avatar ${sizeClass}`}>
        <Image
          src={avatarSrc}
          alt={name}
          fill
          className="object-cover"
          unoptimized
        />
      </span>
    );
  }

  return (
    <span className={`user-avatar user-avatar--initials ${sizeClass}`}>
      {getInitials(name)}
    </span>
  );
}
