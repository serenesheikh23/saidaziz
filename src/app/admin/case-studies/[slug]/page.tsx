import Link from "next/link";
import { notFound } from "next/navigation";
import { getCaseStudy } from "@/lib/case-studies";
import { readPhotos } from "@/lib/content";
import CaseStudyForm from "../case-study-form";

type EditCaseStudyPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function EditCaseStudyPage({
  params,
}: EditCaseStudyPageProps) {
  const { slug } = await params;
  const study = getCaseStudy(slug);

  if (!study) {
    notFound();
  }

  const photos = readPhotos()
    .slice()
    .sort((a, b) => a.order - b.order);
  const usesGitHub = Boolean(process.env.GITHUB_TOKEN);

  return (
    <div className="mx-auto w-full max-w-4xl">
      <header>
        <Link
          href="/admin/case-studies"
          className="text-xs font-medium text-[#9A9A9F] transition-colors hover:text-[#EDEDED]"
        >
          &larr; Back to case studies
        </Link>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.25em] text-[#E53935]">
          Case studies
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#EDEDED] sm:text-3xl">
          Edit case study
        </h1>
        <p className="mt-2 text-sm text-[#9A9A9F]">
          Editing {study.title}.
        </p>
      </header>

      <div className="mt-8">
        <CaseStudyForm
          initialData={study}
          photosList={photos}
          usesGitHub={usesGitHub}
        />
      </div>
    </div>
  );
}
