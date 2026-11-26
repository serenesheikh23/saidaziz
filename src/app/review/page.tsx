import { redirect } from "next/navigation";

export default function ReviewPage() {
  const googleReviewUrl = process.env.NEXT_PUBLIC_GOOGLE_REVIEW_URL;

  if (googleReviewUrl) {
    redirect(googleReviewUrl);
  }

  redirect("/");
}
