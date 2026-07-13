import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession, requireCustomerSession } from "@/lib/auth";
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

export async function GET() {
  const user = await requireCustomerSession();
  const adminActive = Boolean(await getAdminSession());

  if (!user) {
    return NextResponse.json({ user: null, adminActive });
  }

  return NextResponse.json({
    user: userResponse(user),
    adminActive,
  });
}

export async function PATCH(request: Request) {
  const user = await requireCustomerSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const contentType = request.headers.get("content-type") ?? "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const name = formData.get("name");
      const phone = formData.get("phone");
      const address = formData.get("address");
      const city = formData.get("city");
      const age = formData.get("age");
      const avatarFile = formData.get("avatar");

      const data: {
        name?: string;
        phone?: string;
        address?: string;
        city?: string;
        age?: number | null;
        avatar?: string;
      } = {};

      if (typeof name === "string" && name.trim()) data.name = name.trim();
      if (typeof phone === "string") data.phone = phone.trim();
      if (typeof address === "string") data.address = address.trim();
      if (typeof city === "string") data.city = city.trim();
      if (typeof age === "string" && age.trim()) {
        const parsedAge = Number(age.trim());
        if (!Number.isInteger(parsedAge) || parsedAge < 18 || parsedAge > 120) {
          return NextResponse.json({ error: "Age must be between 18 and 120" }, { status: 400 });
        }
        data.age = parsedAge;
      }

      if (avatarFile instanceof File && avatarFile.size > 0) {
        data.avatar = await saveAvatarFile(user.id, avatarFile);
      }

      const updated = await prisma.user.update({
        where: { id: user.id },
        data,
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

      return NextResponse.json({ user: userResponse(updated) });
    }

    const body = await request.json();

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        ...(body.name !== undefined && { name: body.name }),
        ...(body.phone !== undefined && { phone: body.phone }),
        ...(body.address !== undefined && { address: body.address }),
        ...(body.city !== undefined && { city: body.city }),
        ...(body.age !== undefined && { age: body.age }),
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

    return NextResponse.json({ user: userResponse(updated) });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update profile";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
