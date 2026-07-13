import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireCustomerSession } from "@/lib/auth";
import { createOrderReview } from "@/lib/db/reviews";

interface ReviewBody {
  orderId?: string;
  ratingOverall?: number;
  ratingDelivery?: number;
  ratingService?: number;
  ratingWebsite?: number;
  comment?: string;
}

function isValidRating(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 5;
}

export async function POST(request: Request) {
  const user = await requireCustomerSession();
  if (!user) {
    return NextResponse.json({ error: "Please login to leave a review" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as ReviewBody;

    if (!body.orderId) {
      return NextResponse.json({ error: "Order is required" }, { status: 400 });
    }

    if (
      !isValidRating(body.ratingOverall) ||
      !isValidRating(body.ratingDelivery) ||
      !isValidRating(body.ratingService) ||
      !isValidRating(body.ratingWebsite)
    ) {
      return NextResponse.json({ error: "All ratings must be between 1 and 5" }, { status: 400 });
    }

    const review = await createOrderReview({
      orderId: body.orderId,
      userId: user.id,
      customerName: user.name,
      ratingOverall: body.ratingOverall,
      ratingDelivery: body.ratingDelivery,
      ratingService: body.ratingService,
      ratingWebsite: body.ratingWebsite,
      comment: body.comment,
    });

    revalidatePath("/");

    return NextResponse.json({
      id: review.id,
      message: "Thank you! Your review is now live on our website.",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to submit review";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
