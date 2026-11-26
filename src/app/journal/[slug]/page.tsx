import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { readJournal } from "@/lib/content";
import { FadeIn } from "@/components/FadeIn";

function readingTime(text: string): string {
  const wordsPerMinute = 200;
  const words = text.split(/\s+/).length;
  const minutes = Math.max(1, Math.ceil(words / wordsPerMinute));
  return `${minutes} min read`;
}

type JournalPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  const posts = readJournal().filter(
    (post) => post.published && post.body && post.body.length > 0
  );
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: JournalPageProps): Promise<Metadata> {
  const { slug } = await params;
  const posts = readJournal();
  const post = posts.find((p) => p.slug === slug);

  if (!post) {
    notFound();
  }

  if (!post.published || !post.body || post.body.length === 0) {
    notFound();
  }

  const textContent = post.body
    .filter(
      (block: { type: string; text?: string }) =>
        block.type === "p" || block.type === "h2"
    )
    .reduce((acc: string, block: { text?: string }) => acc + (block.text || ""), "");

  const rt = readingTime(textContent);

  // OGImage is not strictly needed; we'll shape the images array manually
  const imageBlocks = post.body.filter(
      (block: { type: string }) => block.type === "image"
    );
  const ogImages = imageBlocks.length > 0
    ? imageBlocks.map((block: { photoId?: string; alt?: string }) => ({
        url: block.photoId ? `/photos/${block.photoId}` : "/photos/placeholder.jpg",
        alt: block.alt,
      }))
    : undefined;

  return {
    title: `${post.title} | AZIZ Photography`,
    description: post.excerpt || post.body[0]?.text || "AZIZ Photography journal",
    openGraph: {
      type: "article",
      locale: "en_CA",
      siteName: "AZIZ Photography",
      title: `${post.title} | AZIZ Photography`,
      description: post.excerpt || post.body[0]?.text || "AZIZ Photography journal",
      images: ogImages,
    },
    twitter: {
      card: "summary",
      title: `${post.title} | AZIZ Photography`,
      description: post.excerpt || post.body[0]?.text || "AZIZ Photography journal",
    },
  };
}

export default async function JournalPage({
  params,
}: JournalPageProps) {
  const { slug } = await params;
  const posts = readJournal();
  const post = posts.find((p) => p.slug === slug);

  if (!post) notFound();

  if (!post.published || !post.body || post.body.length === 0) notFound();

  const textContent = post.body
    .filter(
      (block: { type: string; text?: string }) =>
        block.type === "p" || block.type === "h2"
    )
    .reduce((acc: string, block: { text?: string }) => acc + (block.text || ""), "");

  const rt = readingTime(textContent);

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-28 pt-32 sm:px-8 sm:pb-36 sm:pt-40">
      <FadeIn>
        <header className="relative isolate h-[70vh] min-h-[520px] w-full overflow-hidden">
          <Image
            src="/photos/liwa-dunes.jpg"
            alt="Metro Vancouver landscape"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-[#1C1C1E]/35 via-transparent to-transparent" />

          <div className="absolute inset-x-0 bottom-0 z-10">
            <div className="mx-auto w-full max-w-6xl px-5 pb-10 sm:px-8 sm:pb-14">
              <p className="text-[10px] font-medium uppercase tracking-[0.35em] text-[#E53935]">
                Journal
              </p>
              <h1 className="mt-4 max-w-4xl font-display text-5xl leading-[1.03] tracking-tight text-[#EDEDED] sm:text-7xl">
                {post.title}
              </h1>
              <p className="mt-5 text-[10px] font-medium uppercase tracking-[0.3em] text-[#EDEDED]/70">
                Posted {new Date(post.date).toLocaleDateString("en-CA")}
              </p>
            </div>
          </div>
        </header>
      </FadeIn>

      <article className="mx-auto w-full max-w-6xl px-5 pb-28 sm:px-8 sm:pb-36">
        <FadeIn>
          <section className="prose max-w-xl text-[#EDEDED] mt-8">
            {post.body.map((block, index) => {
              switch (block.type) {
                case "p": {
                  return (
                    <p key={index} className="mb-6">
                      {block.text}
                      {block.alt && (
                        <span className="text-xs text-[#6E6E73] block mt-2">
                          Photo credit: {block.alt}
                        </span>
                      )}
                    </p>
                  );
                }
                case "h2": {
                  return (
                    <h2 key={index} className="mb-6 text-[10px] font-medium uppercase tracking-[0.32em] text-[#E53935]">
                      {block.text}
                    </h2>
                  );
                }
                case "quote": {
                  return (
                    <div key={index} className="mb-6">
                      <blockquote
                        className="border-l border-[#E53935]/60 pl-6 sm:pl-8 font-display italic text-lg leading-relaxed text-[#EDEDED] sm:text-xl"
                      >
                        &ldquo;{block.text}&rdquo;
                      </blockquote>
                      <p className="mt-4 text-[10px] uppercase tracking-[0.28em] text-[#6E6E73]">
                        —{" "}
                        {block.attribution ||
                          "Said Aziz"}
                      </p>
                    </div>
                  );
                }
                case "image": {
                  return (
                    <figure key={index} className="mb-8">
                      <Image
                        src={block.photoId ? `/photos/${block.photoId}` : "/photos/placeholder-01.jpg"}
                        alt={block.alt || "Journal image"}
                        className="rounded-lg border border-white/5 w-full h-object object-cover"
                        fill
                        sizes="100vw"
                      />
                      {block.alt && (
                        <figcaption
                          className="mt-3 text-[10px] text-[#6E6E73] uppercase tracking-[0.2em]"
                        >
                          {block.alt}
                        </figcaption>
                      )}
                    </figure>
                  );
                }
                default:
                  return null;
              }
            })}
          </section>
        </FadeIn>

        <FadeIn>
          <section className="mt-16 border-t border-white/5 pt-8 text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#E53935]">
              Reading time: {rt}
            </p>
            <div className="mt-6">
              <Link
                href="/custom-order"
                className="inline-flex h-11 items-center justify-center rounded-full bg-[#E53935] px-6 text-xs font-medium uppercase tracking-[0.18em] text-[#1C1C1E] transition-colors hover:bg-[#EF5350] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E53935] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1C1C1E]"
              >
                Start a conversation
              </Link>
            </div>
          </section>
        </FadeIn>
      </article>
    </div>
  );
}