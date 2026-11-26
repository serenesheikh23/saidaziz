import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { readJournal, type JournalPost } from "@/lib/content";
import { FadeIn } from "@/components/FadeIn";

function firstImageBody(post: JournalPost) {
  if (!post.body || post.body.length === 0) return null;
  const firstImageBlock = post.body.find(
    (block: { type: string }) => block.type === "image"
  );
  return firstImageBlock;
}

export function generateMetadata(): Metadata {
  return {
    title: "Journal | AZIZ Photography",
    description:
      "Read stories and reflections from AZIZ Photography — events, portraits, and the moments that matter across Metro Vancouver.",
  };
}

export default function JournalIndexPage() {
  const posts = readJournal();

  const visiblePosts = posts.filter(
    (post) => post.published && post.body && post.body.length > 0
  );

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-28 pt-32 sm:px-8 sm:pb-36 sm:pt-40">
      <FadeIn>
        <header className="max-w-2xl">
          <p className="text-[10px] font-medium uppercase tracking-[0.38em] text-[#E53935]">
            Journal
          </p>
          <h1 className="mt-4 font-display text-5xl leading-[1.05] tracking-tight text-[#EDEDED] sm:text-6xl">
            Stories from the lens
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-[#9A9A9F]">
            Reflections, behind-the-scenes, and the stories behind the images.
          </p>
        </header>
      </FadeIn>

      {visiblePosts.length === 0 ? (
        <FadeIn>
          <div className="mt-16 border-y border-white/5 py-20 text-center">
            <p className="font-display text-3xl leading-snug tracking-tight text-[#EDEDED] sm:text-4xl">
              No posts yet.
            </p>
            <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-[#9A9A9F]">
              Journal entries will appear here.
            </p>
          </div>
        </FadeIn>
      ) : (
        <div className="mt-16 grid gap-6 sm:grid-cols-2 sm:gap-10">
          {visiblePosts.map((post) => {
            const firstImage = firstImageBody(post);

            return (
              <FadeIn key={post.slug}>
                <article>
                  <Link
                    href={`/journal/${post.slug}`}
                    className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E53935] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1C1C1E]"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-white/5 bg-[#242426]">
                      {firstImage ? (
                        <Image
                          src={`/photos/${firstImage.photoId}`}
                          alt={firstImage.alt || "Journal image"}
                          fill
                          sizes="(min-width: 640px) 50vw, 100vw"
                          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="h-48 bg-gradient-to-br from-[#2A2A2D] to-[#1C1C1E]" />
                      )}

                      <div className="absolute left-2 top-2 bg-[#1C1C1E]/85 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-[#E53935]">
                        {post.date ? new Date(post.date).toLocaleDateString("en-CA", {
                          month: "short",
                          day: "numeric",
                        }) : "No date"}
                      </div>

                      <div className="absolute right-2 bottom-2 bg-[#1C1C1E]/85 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-[#E53935]">
                        {post.tags?.length || 0}
                      </div>
                    </div>
                  </Link>
                </article>
              </FadeIn>
            );
          })}
        </div>
      )}
    </div>
  );
}