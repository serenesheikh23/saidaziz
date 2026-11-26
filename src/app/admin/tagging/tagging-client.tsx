"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { updatePhotoFeelingAction } from "./actions";
import type { Photo } from "@/types/content";

const FEELINGS = ["Quiet", "Joyful", "Electric", "Tender", "Proud"] as const;

interface TaggedPhoto {
  slug: string;
  feeling: (typeof FEELINGS)[number];
  moment: string;
}

interface TaggingState {
  photos: Photo[];
  currentIndex: number;
  accumulated: TaggedPhoto[];
  commitCount: number;
  status: "idle" | "saving" | "finished" | "error";
  moment: string;
}

interface TaggingClientProps {
  initialPhotos: Photo[];
}

export default function TaggingClient({ initialPhotos }: TaggingClientProps) {
  const [state, setState] = useState<TaggingState>({
    photos: initialPhotos,
    currentIndex: 0,
    accumulated: [],
    commitCount: 0,
    status: "idle",
    moment: "",
  });

  const { photos, currentIndex, accumulated, commitCount, status, moment } = state;
  const totalPhotos = photos.length;
  const currentPhoto = totalPhotos > 0 ? photos[currentIndex] : null;
  const progress = `${accumulated.length} of ${totalPhotos} tagged`;

  function handleSave() {
    if (!currentPhoto) return;

    const feelingInput = document.querySelector(
      'input[name="feeling"]'
    ) as HTMLInputElement | null;
    if (!feelingInput) {
      alert("Please select a feeling.");
      return;
    }
    const feeling = feelingInput.value as (typeof FEELINGS)[number];

    setState((prev) => ({ ...prev, status: "saving" }));

    updatePhotoFeelingAction(currentPhoto.slug, feeling, moment)
      .then((result) => {
        if ((result as { success: boolean }).success) {
          const newAccumulated = [...accumulated, { slug: currentPhoto.slug, feeling, moment }];

          const newCommitCount = commitCount + 1;

          setState({
            photos,
            currentIndex: currentIndex + 1,
            accumulated: newAccumulated,
            commitCount: newCommitCount,
            status: "finished",
            moment: "",
          });
        } else {
          setState({
            ...state,
            status: "error",
          });
        }
      })
      .catch(() => {
        setState({
          ...state,
          status: "error",
        });
      });
  }

  if (status === "finished") {
    return (
      <div className="flex flex-col items-center py-8">
        <p className="text-lg text-[#EDEDED] mb-4">
          All photos tagged! {progress}
        </p>
        <Link
          href="/admin/tagging"
          className="mt-4 inline-flex h-10 items-center justify-center rounded-lg border border-[#3A3A3E] px-5 text-sm font-medium text-[#EDEDED] hover:text-[#EDEDED] transition-colors"
        >
          Tag more photos
        </Link>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="flex flex-col items-center py-8">
        <p className="text-lg text-[#EDEDED] mb-4">Error tagging photo.</p>
        <Link
          href="/admin/tagging"
          className="mt-4 inline-flex h-10 items-center justify-center rounded-lg border border-[#3A3A3E] px-5 text-sm font-medium text-[#EDEDED] hover:text-[#EDEDED] transition-colors"
        >
          Try again
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#3A3A3E] bg-[#2A2A2D] p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[#EDEDED] mb-4">
          Photo Tagging Dashboard
        </h2>
        <p className="text-sm text-[#6E6E73] mb-4">
          {progress}
        </p>

        {currentPhoto && (
          <div className="mb-6">
            <h3 className="text-base font-medium text-[#EDEDED] mb-2">
              {currentPhoto.title}
            </h3>
            <Image
              src={`/photos/${currentPhoto.image}`}
              alt={currentPhoto.alt || currentPhoto.title}
              width={400}
              height={600}
              className="rounded mb-4"
            />
            <p className="text-sm text-[#6E6E73] mb-4">
              {currentPhoto.description || "No description"}
            </p>

            <form
              onSubmit={handleSave}
              className="space-y-4"
            >
              <div className="grid grid-cols-2 gap-4 mb-4">
                {FEELINGS.map((feeling) => {
                  const isSelected = currentPhoto?.feeling === feeling;
                  return (
                    <label
                      key={feeling}
                      className={`flex items-center gap-2 rounded-lg border border-[#3A3A3E] px-3 py-1.5 text-sm cursor-pointer ${isSelected ? "bg-[#E53935]/20 text-[#EF5350]" : "text-[#9A9A9F] hover:bg-[#323236] hover:text-[#EDEDED]"}`}
                    >
                      <input
                        type="radio"
                        name="feeling"
                        value={feeling}
                        checked={isSelected}
                        className="hidden"
                      />
                      <span>{feeling}</span>
                    </label>
                  );
                })}
              </div>

              <button
                type="submit"
                disabled={status === "saving"}
                className="w-full rounded-lg bg-[#E53935] px-4 text-xs font-medium uppercase tracking-[0.24em] text-[#1C1C1E] transition-colors hover:bg-[#EF5350] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {status === "saving" ? "Saving..." : "Save Feeling"}
              </button>
            </form>
          </div>
        )}

        {!currentPhoto && (
          <p className="text-sm text-[#6E6E73]">
            No untagged photos available.
          </p>
        )}

        <div className="mt-8">
          <p className="text-sm text-[#6E6E73] mb-2">
            Total: {totalPhotos} photos, {accumulated.length} tagged
          </p>
          <Link
            href="/admin"
            className="inline-flex h-10 items-center justify-center rounded-lg border border-[#3A3A3E] px-5 text-sm font-medium text-[#9A9A9F] hover:text-[#EDEDED] transition-colors"
          >
            ← Return to dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}