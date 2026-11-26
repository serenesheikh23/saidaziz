"use server";

import fs from "node:fs/promises";
import * as path from "path";
import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import { requireSession } from "@/lib/auth";
import { commitToGitHub } from "@/lib/github";
import { SiteCopySchema } from "@/types/content";

const SITE_COPY_FILE = path.join(process.cwd(), "content", "site-copy.json");

type ActionResult = { success: true } | { error: string };

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function saveSiteCopyAction(formData: FormData): Promise<ActionResult> {
  try {
    await requireSession();
  } catch {
    return { error: "You need to sign in again." };
  }

  try {
    const copy = SiteCopySchema.parse({
      whatIDo: {
        title: text(formData, "whatIDoTitle"),
        tiles: JSON.parse(text(formData, "whatIDoTiles")) || [],
      },
      featuredStory: {
        title: text(formData, "featuredStoryTitle"),
        summary: text(formData, "featuredStorySummary"),
        image: text(formData, "featuredStoryImage"),
        readMoreUrl: text(formData, "featuredStoryReadMoreUrl"),
      },
      howItWorks: {
        title: text(formData, "howItWorksTitle"),
        steps: JSON.parse(text(formData, "howItWorksSteps")) || [],
      },
      credibilityStrip: {
        credentials: JSON.parse(text(formData, "credibilityStripCredentials")) || [],
        featuredWith: JSON.parse(text(formData, "credibilityStripFeaturedWith")) || [],
      },
      testimonials: {
        quotes: JSON.parse(text(formData, "testimonialsQuotes")) || [],
      },
      finalCTA: {
        headline: text(formData, "finalCTAHeadline"),
        buttonText: text(formData, "finalCTAButtonText"),
        buttonUrl: text(formData, "finalCTAButtonUrl"),
        responseTimeText: text(formData, "finalCTAResponseTimeText"),
      },
      about: {
        openingBelief: text(formData, "aboutOpeningBelief"),
        originStory: text(formData, "aboutOriginStory"),
        unexpectedCombination: text(formData, "aboutUnexpectedCombination"),
        personalDetail: text(formData, "aboutPersonalDetail"),
        workInActionImage: text(formData, "aboutWorkInActionImage"),
        softClose: text(formData, "aboutSoftClose"),
        ctaButtonUrl: text(formData, "aboutCtaButtonUrl"),
      },
    });

    const copyJson = `${JSON.stringify(copy, null, 2)}\n`;

    if (process.env.GITHUB_TOKEN) {
      await commitToGitHub(
        [{ path: "content/site-copy.json", content: copyJson }],
        "Update site copy"
      );
    } else {
      const tempFile = `${SITE_COPY_FILE}.tmp`;
      await fs.writeFile(tempFile, copyJson);
      await fs.rename(tempFile, SITE_COPY_FILE);
    }

    revalidatePath("/admin/site-copy");
    revalidatePath("/");
    revalidatePath("/about");

    return { success: true };
  } catch (error) {
    if (error instanceof ZodError) {
      return { error: error.issues[0]?.message ?? "The site copy is invalid." };
    }
    if (error instanceof Error) {
      return { error: error.message };
    }
    return { error: "Could not save the site copy." };
  }
}