"use client"

import Link from "next/link"
import { useAuth } from "@/components/auth/auth-provider"
import { Button } from "@/components/ui/button"
import type { Community } from "@/lib/types"

export function CommunityManageLink({ community }: { community: Community }) {
  const { user } = useAuth()
  if (!user || String(user.id) !== community.ownerId) return null

  return (
    <div className="mt-3 flex justify-end">
      <Link href={`/c/${community.slug}/manage`}>
        <Button variant="outline" size="sm">Manage community</Button>
      </Link>
    </div>
  )
}
