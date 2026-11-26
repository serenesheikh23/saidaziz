import { readPhotos } from "@/lib/content";
import TaggingClient from "./tagging-client";

export default async function TaggingPage() {
  const photos = await readPhotos();

  return (
    <TaggingClient initialPhotos={photos} />
  );
}