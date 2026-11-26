import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const CONTENT_DIR = path.join(process.cwd(), "content");

export async function GET() {
  try {
    const site = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, "site.json"), "utf8"));
    const collections = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, "collections.json"), "utf8"));
    const photos = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, "photos.json"), "utf8"));
    const journal = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, "journal.json"), "utf8"));
    
    return NextResponse.json({ site, collections, photos, journal });
  } catch (error) {
    console.error("Error reading content:", error);
    return NextResponse.json({ error: "Failed to load content" }, { status: 500 });
  }
}
