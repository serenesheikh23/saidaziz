"use server";

import fs from "node:fs/promises";
import * as path from "path";
import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import { requireSession } from "@/lib/auth";
import { commitToGitHub } from "@/lib/github";
import { SiteSchema } from "@/types/content";

const SITE_FILE = path.join(process.cwd(), "content", "site.json");

type ActionResult = { success: true } | { error: string };

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function saveSiteSettingsAction(
  formData: FormData
): Promise<ActionResult> {
  try {
    await requireSession();
  } catch {
    return { error: "You need to sign in again." };
  }

  try {
    const site = SiteSchema.parse({
      siteTitle: text(formData, "siteTitle").trim(),
      tagline: text(formData, "tagline").trim(),
      aboutText: text(formData, "aboutText").trim(),
      policiesText: text(formData, "policiesText").trim(),
      contactEmail: text(formData, "contactEmail").trim(),
      socialLinks: {
        instagram: text(formData, "instagram").trim(),
        x: text(formData, "x").trim(),
        behance: text(formData, "behance").trim(),
        website: text(formData, "website").trim(),
      },
      heroPhoto: text(formData, "heroPhoto").trim(),
    });

    const siteJson = `${JSON.stringify(site, null, 2)}\n`;
    if (process.env.GITHUB_TOKEN) {
      await commitToGitHub(
        [{ path: "content/site.json", content: siteJson }],
        "Update site settings"
      );
    } else {
      const tempFile = `${SITE_FILE}.tmp`;
      await fs.writeFile(tempFile, siteJson);
      await fs.rename(tempFile, SITE_FILE);
    }

    revalidatePath("/admin/settings");
    revalidatePath("/");

    return { success: true };
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        error: error.issues[0]?.message ?? "The site settings are invalid.",
      };
    }
    if (error instanceof Error) {
      return { error: error.message };
    }
    return { error: "Could not save the site settings." };
  }
}
