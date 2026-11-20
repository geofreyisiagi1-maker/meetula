export type Category = 
  | "Technology" 
  | "Sports" 
  | "News" 
  | "Culture" 
  | "Business" 
  | "Entertainment"
  | "Lifestyle"
  | "Education"
  | "Health & Wellness"
  | "Social"
  | "Hobbies & Interests"
  | "Professional"
  | "Other"

export interface Community {
  id: string
  name: string
  slug: string
  description: string
  icon: string
  memberCount: number
  category: Category
  country?: string
  createdAt: Date
  banner?: string
  coverImage?: string
  profileImage?: string
  visibility?: "public" | "private"
  postsToday?: number
  ownerId?: string
  adminIds?: string[]
  moderatorIds?: string[]
  pendingMemberIds?: string[]
  members?: User[]
  moderators?: User[]
  owner?: User
  postCount?: number
  rules?: string[]
}

export interface User {
  id: string
  username: string
  displayName: string
  avatar: string
  bio: string
  karma: number
  joinedAt: Date
  location?: string
  website?: string
  activityVisibility?: "public" | "hidden"
}

export interface Post {
  id: string
  slug?: string
  title: string
  content: string
  type: "discussion" | "question"
  authorId: string
  communityId: string
  imageUrl?: string
  imageUrls?: string[]
  upvotes: number
  downvotes: number
  commentCount: number
  isAnswered?: boolean
  createdAt: Date
  author?: User
  community?: Community
  myVote?: number
}

export interface Comment {
  id: string
  content: string
  authorId: string
  postId: string
  parentId?: string
  upvotes: number
  downvotes: number
  isAcceptedAnswer?: boolean
  createdAt: Date
  author?: User
  myVote?: number
}

export type SortOption = "hot" | "new" | "top"
