import type { Metadata } from "next"
import { CreateCommunityForm } from "@/components/community/create-community-form"

export const metadata: Metadata = {
  title: "Create a Community | Meetula",
  description: "Create a welcoming community on Meetula and bring people together around what matters.",
}

export default function CreateCommunityPage() {
  return <CreateCommunityForm />
}
