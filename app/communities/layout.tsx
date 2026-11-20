import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Explore African Communities",
  description:
    "Discover and join communities across Africa. Find people who share your interests, ask questions, and join meaningful conversations.",
  alternates: {
    canonical: "/communities",
  },
  openGraph: {
    title: "Explore African Communities",
    description:
      "Find your people, discover new interests, and join conversations in Meetula communities.",
    url: "/communities",
  },
}

export default function CommunitiesLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children
}
