
export type CampusEvent = {
  id: string;
  slug: string;
  title: string;
  clubSlug: string;
  category: string;
  date: string;
  time: string;
  location: string;
  description: string;
  status: "upcoming" | "past";
};

export const events: CampusEvent[] = [
    {
    id: "dev-event-001",
    slug: "technical-workshop-demo",
    title: "Technical Workshop (Demo)",
    clubSlug: "technical",
    category: "Technology",
    date: "Demo date — not scheduled",
    time: "To be announced",
    location: "To be announced",
    description:
      "Sample event for testing the website. This is not a real college event.",
    status: "upcoming",
  },
  {
    id: "dev-event-002",
    slug: "sports-meet-demo",
    title: "Sports Meet (Demo)",
    clubSlug: "sports",
    category: "Sports",
    date: "Demo date — not scheduled",
    time: "To be announced",
    location: "To be announced",
    description:
      "Sample event for testing event cards. This is not a real college event.",
    status: "upcoming",
  },
  {
    id: "dev-event-003",
    slug: "cultural-showcase-demo",
    title: "Cultural Showcase (Demo)",
    clubSlug: "cultural",
    category: "Culture",
    date: "Past event demo",
    time: "Not scheduled",
    location: "Demo location",
    description:
      "Sample past event for testing the past-events section.",
    status: "past",
  },
];
