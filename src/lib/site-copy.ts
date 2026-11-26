import fs from "fs";
import * as path from "path";

export interface WhatIDoTile {
  title: string;
  feeling: string;
  collectionSlug: string;
  image: string;
}

export interface WhatIDoSection {
  title: string;
  tiles: WhatIDoTile[];
}

export interface FeaturedStorySection {
  title: string;
  summary: string;
  image: string;
  readMoreUrl: string;
}

export interface HowItWorksStep {
  title: string;
  copy: string;
}

export interface HowItWorksSection {
  title: string;
  steps: HowItWorksStep[];
}

export interface CredibilityStripSection {
  credentials: string[];
  featuredWith: string[];
}

export interface Testimonial {
  quote: string;
  name: string;
  context: string;
}

export interface TestimonialsSection {
  quotes: Testimonial[];
}

export interface FinalCTASection {
  headline: string;
  buttonText: string;
  buttonUrl: string;
  responseTimeText: string;
}

export interface AboutPageContent {
  openingBelief: string;
  originStory: string;
  unexpectedCombination: string;
  personalDetail: string;
  workInActionImage: string;
  softClose: string;
  ctaButtonUrl: string;
}

export interface SiteCopy {
  whatIDo: WhatIDoSection;
  featuredStory: FeaturedStorySection;
  howItWorks: HowItWorksSection;
  credibilityStrip: CredibilityStripSection;
  testimonials: TestimonialsSection;
  finalCTA: FinalCTASection;
  about: AboutPageContent;
}

const CONTENT_DIR = path.join(process.cwd(), "content");

export function readSiteCopy(): SiteCopy {
  const raw = fs.readFileSync(path.join(CONTENT_DIR, "site-copy.json"), "utf8");
  return JSON.parse(raw) as SiteCopy;
}