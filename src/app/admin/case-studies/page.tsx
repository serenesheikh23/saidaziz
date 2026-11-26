import Image from "next/image";
import Link from "next/link";
import {
  getCaseStudyHero,
  getCaseStudyPlaceholderFields,
  readCaseStudies,
} from "@/lib/case-studies";
import { CaseStudyRowActions } from "./case-study-row-actions";

function StatusBadge({
  published,
  featured,
}: {
  published: boolean;
  featured: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span
        className={
          published
            ? "inline-flex items-center gap-1.5 rounded-full bg-[#2E7D32]/15 px-2 py-0.5 text-xs font-medium text-[#66BB6A]"
            : "inline-flex items-center gap-1.5 rounded-full bg-[#3A3A3E] px-2 py-0.5 text-xs font-medium text-[#9A9A9F]"
        }
      >
        <span
          aria-hidden="true"
          className={
            published
              ? "h-1.5 w-1.5 rounded-full bg-[#66BB6A]"
              : "h-1.5 w-1.5 rounded-full bg-[#6E6E73]"
          }
        />
        {published ? "Published" : "Draft"}
      </span>
      {featured ? (
        <span className="rounded-full bg-[#E53935]/15 px-2 py-0.5 text-xs font-medium text-[#FF8A80]">
          Featured
        </span>
      ) : null}
    </div>
  );
}

export default function AdminCaseStudiesPage() {
  const studies = readCaseStudies();

  return (
    <div className="mx-auto w-full max-w-5xl">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#E53935]">
            Content
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#EDEDED] sm:text-3xl">
            Case studies
          </h1>
          <p className="mt-2 text-sm text-[#9A9A9F]">
            {studies.length} {studies.length === 1 ? "case study" : "case studies"}
          </p>
        </div>
        <Link
          href="/admin/case-studies/new"
          className="inline-flex h-10 items-center justify-center rounded-lg bg-[#E53935] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#EF5350]"
        >
          Add Case Study
        </Link>
      </header>

      <div className="mt-6 overflow-hidden rounded-xl border border-[#3A3A3E] bg-[#2A2A2D]">
        <div className="hidden grid-cols-[64px_minmax(0,1fr)_140px_130px_170px] gap-4 border-b border-[#3A3A3E] px-4 py-3 text-xs font-medium uppercase tracking-wider text-[#9A9A9F] md:grid">
          <span>Hero</span>
          <span>Case study</span>
          <span>Status</span>
          <span>Placeholders</span>
          <span className="text-right">Actions</span>
        </div>

        {studies.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-[#9A9A9F]">
            No case studies yet. Add your first story.
          </p>
        ) : (
          <ul className="divide-y divide-[#3A3A3E]">
            {studies.map((study) => {
              const hero = getCaseStudyHero(study);
              const placeholders = getCaseStudyPlaceholderFields(study);

              return (
                <li
                  key={study.id}
                  className="grid grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 md:grid-cols-[64px_minmax(0,1fr)_140px_130px_170px] md:gap-4"
                >
                  <div className="relative h-14 w-14 overflow-hidden rounded-lg bg-[#1C1C1E]">
                    {hero.src ? (
                      <Image
                        src={hero.src}
                        alt={hero.alt}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-sm font-semibold text-[#6E6E73]">
                        {study.title.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#EDEDED]">
                      {study.title}
                    </p>
                    <p className="truncate text-xs text-[#6E6E73]">
                      {study.client} &middot; {study.year}
                    </p>
                    <p className="truncate text-xs text-[#6E6E73]">
                      {study.slug}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 md:hidden">
                      <StatusBadge
                        published={study.published}
                        featured={study.featured}
                      />
                      {placeholders.length > 0 ? (
                        <span className="text-xs text-[#F5A623]">
                          {placeholders.length} to replace
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="hidden md:block">
                    <StatusBadge
                      published={study.published}
                      featured={study.featured}
                    />
                  </div>

                  <div className="hidden md:block">
                    {placeholders.length > 0 ? (
                      <span className="text-sm text-[#F5A623]">
                        {placeholders.length} to replace
                      </span>
                    ) : (
                      <span className="text-sm text-[#66BB6A]">Ready</span>
                    )}
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    <Link
                      href={`/admin/case-studies/${study.slug}`}
                      className="rounded-md border border-[#3A3A3E] px-2 py-1 text-xs text-[#9A9A9F] transition-colors hover:border-[#E53935] hover:text-[#EDEDED]"
                    >
                      Edit
                    </Link>
                    <CaseStudyRowActions
                      slug={study.slug}
                      title={study.title}
                      published={study.published}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
