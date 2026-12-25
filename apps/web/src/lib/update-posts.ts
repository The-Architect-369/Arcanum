import { siteLog } from "@/lib/public-site";
export const pillarNames = {
  arcanum: "The Arcanum",
  hope: "Hope",
  arcnet: "ARCnet",
  vitae: "Vitae",
  tempus: "Tempus",
} as const;
export type PillarId = keyof typeof pillarNames;
type Destination = { href: string; label: string };
function explore(pillar: PillarId): Destination {
  return {
    href: "/updates?view=next&domain=" + pillar,
    label: "Explore " + pillarNames[pillar],
  };
}
const android: Destination = {
  href: "/updates?view=available&platform=android",
  label: "Open Experience",
};
export type UpdatePost = {
  id: string;
  date: string;
  title: string;
  summary: string;
  sampleReflection?: string;
  paragraphs: string[];
  topic?: "arcanum" | "arcnet" | "website";

  subject?: "hope" | "vitae" | "tempus" | "arcnet";
  updateType?: "release" | "progress" | "website";
  category: "development" | "website";
  status: string;
  image?: { src: string; alt: string; width: number; height: number };
  pillar: PillarId;
  action: Destination;
  publication: "published";
  source?: string;
};
export const developmentPosts: UpdatePost[] = [
  {
    id: "a19-core-integrated",
    pillar: "hope",
    action: explore("hope"),
    publication: "published",
    date: "2026-10-14",
    title: "A steadier home for reflections",
    summary: "A few words today can be a small kindness to yourself tomorrow.",
    sampleReflection: "“Tomorrow I want to leave time for a walk.”",
    paragraphs: [
      "When you come back to that line on your phone, you might remember what made you write it. Perhaps you took the walk. Perhaps you still need it.",
      "In October we added protected collections to the version we were testing. You could already save a reflection and return to it on the same Android phone. We still needed to check how a backup would open on a second device, so the public download stayed at Build 34.",
    ],
    subject: "hope",
    topic: "arcanum",
    updateType: "progress",
    category: "development",
    status: "Integrated · public download unchanged",
    source: "https://github.com/The-Architect-369/Arcanum/pull/102",
  },
  {
    id: "a18-public-release",
    pillar: "arcnet",
    action: android,
    publication: "published",
    date: "2026-10-05",
    title: "A conversation you choose to keep",
    summary:
      "Sometimes one sentence in a long answer is worth coming back to. You decide whether to save the reply.",
    paragraphs: [
      "With Android Build 34, you can ask a question of a language model you’ve set up at home. Read the answer, take a moment, and decide whether you want it to become part of the record you keep.",
      "Installing the app leaves the model disconnected. You’ll need to set up that connection before you can have this conversation.",
    ],
    topic: "arcanum",
    updateType: "release",
    category: "development",
    status: "Public pre-genesis Android · Build 34",
    source: "https://updates.the-arcanum.net/updates/release.json",
  },
];
const journalPosts: Record<
  string,
  Pick<UpdatePost, "pillar" | "action" | "summary" | "paragraphs">
> = {
  "v07-living-light-baseline": {
    summary:
      "On our homepage, a single thread of light carries you through seven scenes.",
    paragraphs: [
      "We wanted to give you a way to wander through the ideas behind Arcanum before choosing what to read. Follow the light for as long as you like. When something catches your eye, pause there and follow it into the writing.",
      "You can take this first journey in your browser.",
    ],
    pillar: "arcanum",
    action: explore("arcanum"),
  },
  "a18-reviewed-conversation-release": {
    summary:
      "Before you send a question from your phone, you get to see what will travel with it.",
    paragraphs: [
      "Imagine asking for help with a project. You may want to share the problem while keeping a personal note to yourself. Review the request before deciding whether to send it to the model you’ve configured at home.",
      "When the answer comes back, you have a second decision to make. Sending a question and saving the reply are separate steps.",
    ],
    pillar: "arcnet",
    action: android,
  },
  "shared-release-discovery": {
    summary:
      "Which Android version should you download? We’ve given the website and compatible apps one place to look for the answer.",
    paragraphs: [
      "When we approve a release, its listing pairs the version number with the exact file for that build. Whether you start on the website or check from a compatible Android app, you can compare the same information before deciding to download.",
    ],
    pillar: "arcanum",
    action: android,
  },
  "a14-2-download": {
    summary:
      "How can you tell which Android file you’ve received? We added a way to check.",
    paragraphs: [
      "For the A14.2 test build, we published the build number, the signing certificate’s fingerprint, and a checksum alongside the download. A checksum is a fingerprint for a file. Comparing it with the published value helps you check that your copy matches the one we shared.",
      "This was an early test release. It predates the invitation-only Alpha.",
    ],
    pillar: "arcanum",
    action: android,
  },
  "public-site-v2": {
    summary:
      "If one idea stays with you after the introduction, where can you take it next?",
    paragraphs: [
      "We gave each pillar a page of its own. You could begin with a question about time, follow it into Tempus, and then turn to the principles and readings behind the work.",
      "We also began keeping a public journal so you could return later and see what had changed since your last visit.",
    ],
    pillar: "arcanum",
    action: explore("arcanum"),
  },
  "public-site-v1": {
    summary:
      "This was the day we opened our first public doorway into Arcanum.",
    paragraphs: [
      "When the homepage first appeared, the Android download was still ahead of us. We wanted you to be able to look around while we built it, to see what we were trying to make and decide what you wanted to follow.",
      "If you’re reading back through these stories, this is where our public account begins.",
    ],
    pillar: "arcanum",
    action: explore("arcanum"),
  },
};
export const websitePosts: UpdatePost[] = siteLog.entries.map((entry) => ({
  id: entry.id,
  ...journalPosts[entry.id],
  publication: "published",
  date: entry.date,
  title: entry.title,
  topic: "website",
  updateType: "website",
  category: "website",
  status:
    entry.state === "merged"
      ? "Recorded website integration"
      : "Dated website journal",
  source: "pullRequest" in entry ? entry.pullRequest : "/site-log.json",
}));
export const allUpdatePosts = [...developmentPosts, ...websitePosts].sort(
  (a, b) => b.date.localeCompare(a.date),
);

const ids = new Set<string>();
for (const post of allUpdatePosts) {
  if (!post.id || ids.has(post.id) || !post.pillar || !post.action)
    throw new Error("Incomplete or duplicate Current post: " + post.id);
  ids.add(post.id);
}
