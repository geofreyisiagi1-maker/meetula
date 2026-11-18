"use client"

import { createContext, useContext, useState, type ReactNode } from "react"

export type ActivityVisibility = "public" | "hidden"

type ProfilePrivacyContextValue = {
  isOwner: boolean
  visibility: ActivityVisibility
  setVisibility: (visibility: ActivityVisibility) => void
}

const ProfilePrivacyContext = createContext<ProfilePrivacyContextValue | null>(null)

export function ProfilePrivacyProvider({
  children,
  isOwner,
  initialVisibility,
}: {
  children: ReactNode
  isOwner: boolean
  initialVisibility: ActivityVisibility
}) {
  const [visibility, setVisibility] = useState(initialVisibility)

  return (
    <ProfilePrivacyContext.Provider value={{ isOwner, visibility, setVisibility }}>
      {children}
    </ProfilePrivacyContext.Provider>
  )
}

export function useProfilePrivacy() {
  const context = useContext(ProfilePrivacyContext)

  if (!context) {
    throw new Error("Profile privacy controls must be inside ProfilePrivacyProvider.")
  }

  return context
}
