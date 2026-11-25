import { readPhotos } from "@/lib/content";
import { PreviewBadgeDismiss } from "./preview-badge-dismiss";

export default function PreviewBadge() {
  const photos = readPhotos();

  const hasPlaceholder = photos.some((photo) => {
    const placeholderImage = photo.image.toLowerCase().startsWith("placeholder-");
    const placeholderPayment = photo.options.some(
      (option) =>
        option.paymentLinkAED.toUpperCase().includes("PLACEHOLDER") ||
        option.paymentLinkUSD.toUpperCase().includes("PLACEHOLDER")
    );
    return placeholderImage || placeholderPayment;
  });

  if (!hasPlaceholder) return null;

  return <PreviewBadgeDismiss />;
}
