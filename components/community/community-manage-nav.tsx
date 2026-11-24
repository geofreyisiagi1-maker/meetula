"use client"

import { useEffect, useState } from "react"

const sections = [
  { id: "overview", label: "Overview" },
  { id: "settings", label: "Community info" },
  { id: "rules", label: "Rules" },
  { id: "access", label: "Membership access" },
  { id: "members", label: "Members & moderators" },
  { id: "moderation", label: "Moderation" },
]

export function CommunityManageNav() {
  const [activeSection, setActiveSection] = useState("overview")

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSections = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)

        if (visibleSections[0]) setActiveSection(visibleSections[0].target.id)
      },
      { rootMargin: "-72px 0px -70% 0px", threshold: 0 },
    )

    sections.forEach(({ id }) => {
      const section = document.getElementById(id)
      if (section) observer.observe(section)
    })

    return () => observer.disconnect()
  }, [])

  return (
    <aside className="sticky top-14 z-30 -mx-3 border-y border-border/70 bg-card/95 p-3 shadow-sm backdrop-blur sm:-mx-4 lg:top-16 lg:mx-0 lg:h-fit lg:rounded-2xl lg:border lg:p-3">
      <p className="px-1 pb-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground lg:px-3">
        Manage community
      </p>
      <nav
        aria-label="Community management sections"
        className="flex gap-1 overflow-x-auto text-sm lg:flex-col lg:overflow-visible"
      >
        {sections.map(({ id, label }) => (
          <a
            key={id}
            href={`#${id}`}
            aria-current={activeSection === id ? "location" : undefined}
            onClick={() => setActiveSection(id)}
            className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-2 font-medium transition-colors ${
              activeSection === id
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            {label}
          </a>
        ))}
      </nav>
    </aside>
  )
}
