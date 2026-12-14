
export type Club = {
  slug: string;
  number: string;
  name: string;
  tagline: string;
  description: string;
  symbol: string;
  background: string;
  accent: string;
};

export type ClubEvent = {
  slug: string;
  title: string;
  category: string;
  description: string;
  event_date: string | null;
  event_time: string | null;
  location: string;
  event_status: "upcoming" | "completed";
  poster_url: string | null;
};

export type ClubProfile = {
  about: string | null;
  mission: string | null;
  activities: string | null;
  mentor_name: string | null;
  mentor_designation: string | null;
  mentor_bio: string | null;
  mentor_photo_path: string | null;
  secretary_name: string | null;
  secretary_designation: string | null;
  secretary_bio: string | null;
  secretary_photo_path: string | null;
};

export type ClubGalleryImage = {
  id: string;
  storage_path: string;
  caption: string | null;
  created_at: string;
};

export type ClubExperienceProps = {
  club: Club;
  profile: ClubProfile | null;
  upcomingEvents: ClubEvent[];
  pastEvents: ClubEvent[];
  galleryImages: ClubGalleryImage[];
};

export const clubs: Club[] = [
  {
    slug: "technical",
    number: "01",
    name: "Technical Club",
    tagline: "Ideas into systems.",
    description:
      "Build, experiment, and turn curiosity into working ideas.",
    symbol: "⌘",
    background: "#EAF2F3",
    accent: "#4D91A4",
  },
  {
    slug: "sports",
    number: "02",
    name: "Sports Club",
    tagline: "Move as one.",
    description:
      "Find your team, challenge yourself, and share the momentum.",
    symbol: "◎",
    background: "#F4E9DD",
    accent: "#B96D40",
  },
  {
    slug: "media",
    number: "03",
    name: "Media Club",
    tagline: "Every frame tells a story.",
    description:
      "Explore storytelling through images, film, and creative work.",
    symbol: "▧",
    background: "#F3E8DF",
    accent: "#A45F48",
  },
  {
    slug: "literature",
    number: "04",
    name: "Literature Club",
    tagline: "Ideas beyond the page.",
    description:
      "Discover reading, writing, discussion, and new perspectives.",
    symbol: "Aa",
    background: "#EDF0E8",
    accent: "#718366",
  },
  {
    slug: "cultural",
    number: "05",
    name: "Cultural Club",
    tagline: "Many expressions. One community.",
    description:
      "Explore creativity, performances, and shared experiences.",
    symbol: "✳",
    background: "#F7EAE4",
    accent: "#C96E53",
  },
];
