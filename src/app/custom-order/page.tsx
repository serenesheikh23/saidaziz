import type { Metadata } from "next";
import CustomOrderForm from "@/components/CustomOrderForm";
import { getPhoto } from "@/lib/content";

export function generateMetadata(): Metadata {
  return {
    title: "Custom order",
    description: "Commission a custom print.",
  };
}

type CustomOrderPageProps = {
  searchParams: Promise<{ photo?: string | string[] }>;
};

export default async function CustomOrderPage({
  searchParams,
}: CustomOrderPageProps) {
  const { photo } = await searchParams;
  const photoSlug = typeof photo === "string" ? photo : undefined;
  const selectedPhoto = photoSlug ? getPhoto(photoSlug) : undefined;

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-28 pt-32 sm:px-8 sm:pb-36 sm:pt-40">
      <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.38em] text-[#E53935]">
            Custom order
          </p>
          <h1 className="mt-4 font-display text-5xl leading-[1.05] tracking-tight text-[#EDEDED] sm:text-6xl">
            Commission a print
          </h1>
          <p className="mt-5 max-w-md text-base leading-7 text-[#9A9A9F]">
            Looking for a different size, a framed piece or a photograph that
            is not in the shop? Share what you have in mind and I will put
            together the details.
          </p>

          <div className="mt-10 border-t border-white/5 pt-6">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#6E6E73]">
              What to include
            </p>
            <ul className="mt-4 space-y-3">
              {[
                "Your preferred size or dimensions",
                "Where the print will hang",
                "Any deadline you are working towards",
                "A budget range, if you have one",
              ].map((item) => (
                <li
                  key={item}
                  className="flex gap-3 text-sm leading-6 text-[#9A9A9F]"
                >
                  <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-[#E53935]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <CustomOrderForm
          initialPhotoSlug={selectedPhoto?.slug}
          initialPhotoTitle={selectedPhoto?.title}
        />
      </div>
    </div>
  );
}
