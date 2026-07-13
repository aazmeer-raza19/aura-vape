import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { clearAdminSession, hashPassword, setCustomerSession } from "@/lib/auth";
import { getInitials } from "@/lib/user-utils";
import { saveAvatarFile } from "@/lib/upload-avatar";

function userResponse(user: {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  city: string | null;
  age: number | null;
  avatar: string | null;
}) {
  return {
    ...user,
    initials: getInitials(user.name),
  };
}

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get("content-type") ?? "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const name = String(formData.get("name") ?? "").trim();
      const email = String(formData.get("email") ?? "").trim().toLowerCase();
      const phone = String(formData.get("phone") ?? "").trim();
      const password = String(formData.get("password") ?? "");
      const avatarFile = formData.get("avatar");
      const ageRaw = String(formData.get("age") ?? "").trim();
      const city = String(formData.get("city") ?? "").trim();
      const address = String(formData.get("address") ?? "").trim();

      if (!name || !email || !phone || !password) {
        return NextResponse.json({ error: "All fields are required" }, { status: 400 });
      }

      if (!(avatarFile instanceof File) || avatarFile.size === 0) {
        return NextResponse.json({ error: "Profile photo is required" }, { status: 400 });
      }

      if (password.length < 6) {
        return NextResponse.json(
          { error: "Password must be at least 6 characters" },
          { status: 400 },
        );
      }

      let age: number | undefined;
      if (ageRaw) {
        age = Number(ageRaw);
        if (!Number.isInteger(age) || age < 18 || age > 120) {
          return NextResponse.json({ error: "Age must be between 18 and 120" }, { status: 400 });
        }
      }

      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        return NextResponse.json({ error: "Email already registered" }, { status: 409 });
      }

      const hashedPassword = await hashPassword(password);
      const user = await prisma.user.create({
        data: {
          name,
          email,
          phone,
          password: hashedPassword,
          role: "CUSTOMER",
          ...(city && { city }),
          ...(address && { address }),
          ...(age !== undefined && { age }),
        },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          address: true,
          city: true,
          age: true,
          avatar: true,
        },
      });

      const avatarPath = await saveAvatarFile(user.id, avatarFile);
      const updatedUser = await prisma.user.update({
        where: { id: user.id },
        data: { avatar: avatarPath },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          address: true,
          city: true,
          age: true,
          avatar: true,
        },
      });

      await clearAdminSession();
      await setCustomerSession({
        userId: updatedUser.id,
        email: updatedUser.email,
        name: updatedUser.name,
        role: "CUSTOMER",
      });

      return NextResponse.json({ user: userResponse(updatedUser) });
    }

    const { name, email, phone, password } = await request.json();

    if (!name || !email || !phone || !password) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    return NextResponse.json({ error: "Profile photo is required" }, { status: 400 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Registration failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
