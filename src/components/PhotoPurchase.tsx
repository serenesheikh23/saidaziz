"use client";

import Link from "next/link";
import { useState } from "react";
import type { PhotoOption } from "@/types/content";

type Currency = "AED" | "USD";

export default function PhotoPurchase({
  photoSlug,
  options,
  forSale,
}: {
  photoSlug: string;
  options: PhotoOption[];
  forSale: boolean;
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [currency, setCurrency] = useState<Currency>("AED");

  if (!forSale || options.length === 0) return null;

  const selected =
    options[Math.min(selectedIndex, options.length - 1)] ?? options[0];
  if (!selected) return null;

  const price = currency === "AED" ? selected.priceAED : selected.priceUSD;
  const paymentLink =
    currency === "AED" ? selected.paymentLinkAED : selected.paymentLinkUSD;
  const formattedPrice = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    currencyDisplay: "code",
    maximumFractionDigits: 0,
  }).format(price);

  return (
    <>
      <section
        aria-labelledby="purchase-heading"
        className="rounded-xl border border-white/10 bg-[#242426] p-5 sm:p-7"
      >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#E53935]">
            Acquire
          </p>
          <h2
            id="purchase-heading"
            className="mt-2 font-display text-2xl tracking-tight text-[#EDEDED]"
          >
            Purchase a print
          </h2>
        </div>

        <div
          role="group"
          aria-label="Currency"
          className="inline-flex rounded-full border border-white/10 bg-[#1C1C1E] p-1"
        >
          {(["AED", "USD"] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCurrency(item)}
              aria-pressed={currency === item}
              className={`rounded-full px-4 py-1.5 text-[10px] font-medium tracking-[0.16em] transition-colors ${
                currency === item
                  ? "bg-[#E53935] text-white"
                  : "text-[#9A9A9F] hover:text-[#EDEDED]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-2 sm:grid-cols-3">
        {options.map((option, index) => {
          const active = index === selectedIndex;
          return (
            <button
              key={`${option.label}-${option.size}-${option.frame}-${index}`}
              type="button"
              onClick={() => setSelectedIndex(index)}
              aria-pressed={active}
              className={`rounded-lg border p-4 text-left transition-colors ${
                active
                  ? "border-[#E53935] bg-[#E53935]/5"
                  : "border-white/10 bg-[#1C1C1E] hover:border-white/25"
              }`}
            >
              <span className="block text-sm font-medium text-[#EDEDED]">
                {option.label}
              </span>
              <span className="mt-1 block text-xs text-[#9A9A9F]">
                {option.size}
              </span>
              <span className="mt-2 block text-[10px] uppercase tracking-[0.16em] text-[#6E6E73]">
                Frame: {option.frame}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-5 border-t border-white/10 pt-5">
        <div>
          <p className="text-[10px] uppercase tracking-[0.28em] text-[#6E6E73]">
            Price
          </p>
          <p className="mt-1 font-display text-3xl tracking-tight text-[#EDEDED]">
            {formattedPrice}
          </p>
        </div>

        {paymentLink ? (
          <a
            href={paymentLink}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#E53935] px-7 text-xs font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#C92F2C]"
          >
            Buy print
            <span aria-hidden="true">&rarr;</span>
          </a>
        ) : (
          <div className="flex flex-col items-end gap-2">
            <button
              type="button"
              disabled
              className="inline-flex h-11 cursor-not-allowed items-center justify-center rounded-full border border-white/10 bg-white/5 px-6 text-xs font-medium uppercase tracking-[0.16em] text-[#6E6E73]"
            >
              Contact for this option
            </button>
            <Link
              href={`/custom-order?photo=${encodeURIComponent(photoSlug)}`}
              className="text-xs text-[#9A9A9F] underline decoration-white/20 underline-offset-4 transition-colors hover:text-[#EDEDED]"
            >
              Request a custom order
            </Link>
          </div>
        )}
      </div>
      </section>
      <p className="mt-6 text-xs text-[#6E6E73]">
        Need a different size or frame?{" "}
        <Link
          href={`/custom-order?photo=${photoSlug}`}
          className="text-[#EDEDED] underline decoration-[#E53935] underline-offset-4 hover:text-[#E53935]"
        >
          Commission a custom print
        </Link>.
      </p>
    </>
  );
}
