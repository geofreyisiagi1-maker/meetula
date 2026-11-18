import type { Community, User, Post, Comment } from "./types"

export const communities: Community[] = [
  {
    id: "1",
    name: "Kampala Life",
    slug: "kampala-life",
    description: "Discussions about life in Kampala - events, recommendations, stories from the capital city",
    icon: "🏙️",
    memberCount: 45200,
    category: "Lifestyle",
    country: "Uganda",
    createdAt: new Date("2023-01-15"),
  },
  {
    id: "2",
    name: "Tech Uganda",
    slug: "tech-uganda",
    description: "For developers, startups, and tech enthusiasts building the future of Uganda",
    icon: "💻",
    memberCount: 23400,
    category: "Technology",
    country: "Uganda",
    createdAt: new Date("2023-02-20"),
  },
  {
    id: "3",
    name: "Boda Boda Stories",
    slug: "boda-boda-stories",
    description: "Share your transportation adventures, commuting tales, and traffic updates",
    icon: "🏍️",
    memberCount: 31800,
    category: "Lifestyle",
    country: "Uganda",
    createdAt: new Date("2023-03-10"),
  },
  {
    id: "4",
    name: "Ugandan Foodies",
    slug: "ugandan-foodies",
    description: "Local cuisine, restaurant reviews, recipes, and food culture discussions",
    icon: "🍲",
    memberCount: 28900,
    category: "Culture",
    country: "Uganda",
    createdAt: new Date("2023-01-25"),
  },
  {
    id: "5",
    name: "Pearl Sports",
    slug: "pearl-sports",
    description: "Football, cricket, athletics and all sports in Uganda - discussions and match threads",
    icon: "⚽",
    memberCount: 52100,
    category: "Sports",
    country: "Uganda",
    createdAt: new Date("2023-02-05"),
  },
  {
    id: "6",
    name: "Business & Hustle",
    slug: "business-hustle",
    description: "Entrepreneurship, job opportunities, side hustles, and business advice",
    icon: "💼",
    memberCount: 38700,
    category: "Business",
    country: "Uganda",
    createdAt: new Date("2023-03-01"),
  },
  {
    id: "7",
    name: "Muzungu Diaries",
    slug: "muzungu-diaries",
    description: "For expats, visitors, and cultural exchange - ask questions, share experiences",
    icon: "🌍",
    memberCount: 12300,
    category: "Culture",
    country: "Uganda",
    createdAt: new Date("2023-04-15"),
  },
  {
    id: "8",
    name: "Politics & News",
    slug: "politics-news",
    description: "Current affairs, political discussions, and news analysis for Uganda",
    icon: "📰",
    memberCount: 41600,
    category: "News",
    country: "Uganda",
    createdAt: new Date("2023-01-10"),
  },
  {
    id: "9",
    name: "Campus Talk",
    slug: "campus-talk",
    description: "University life, education discussions, student resources and campus events",
    icon: "🎓",
    memberCount: 19800,
    category: "Education",
    country: "Uganda",
    createdAt: new Date("2023-02-28"),
  },
  {
    id: "10",
    name: "Arts & Culture",
    slug: "arts-culture",
    description: "Music, art, film, heritage, and celebrating Ugandan creativity",
    icon: "🎨",
    memberCount: 16500,
    category: "Entertainment",
    country: "Uganda",
    createdAt: new Date("2023-03-20"),
  },
]

export const users: User[] = [
  {
    id: "1",
    username: "kampala_tech",
    displayName: "Sarah Nakato",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=sarah",
    bio: "Software developer | Building cool stuff in Kampala | Tech Uganda moderator",
    karma: 12450,
    joinedAt: new Date("2023-01-20"),
  },
  {
    id: "2",
    username: "bodaman_ug",
    displayName: "James Okello",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=james",
    bio: "Daily commuter, weekend explorer. Sharing my Kampala adventures!",
    karma: 8920,
    joinedAt: new Date("2023-02-15"),
  },
  {
    id: "3",
    username: "pearl_foodie",
    displayName: "Grace Auma",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=grace",
    bio: "Food blogger | Rolex enthusiast | Exploring Uganda one meal at a time",
    karma: 15680,
    joinedAt: new Date("2023-01-28"),
  },
  {
    id: "4",
    username: "cranes_fan",
    displayName: "David Ssemwanga",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=david",
    bio: "Uganda Cranes forever! Sports analyst and passionate football fan",
    karma: 21340,
    joinedAt: new Date("2023-02-01"),
  },
  {
    id: "5",
    username: "startup_queen",
    displayName: "Patricia Nalubega",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=patricia",
    bio: "Founder @TechStartupUG | Empowering women in business | Kampala based",
    karma: 18790,
    joinedAt: new Date("2023-03-05"),
  },
  {
    id: "6",
    username: "mak_student",
    displayName: "Brian Kato",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=brian",
    bio: "Final year @ Makerere | Computer Science | Building the future",
    karma: 6540,
    joinedAt: new Date("2023-04-10"),
  },
]

export const posts: Post[] = [
  {
    id: "1",
    title: "Best rolex spots in Kampala? Looking for recommendations",
    content: "I've been craving some good rolex lately and want to explore beyond my usual spots. Where do you get the best rolex in Kampala? Looking for places with generous fillings and that perfect chapati texture. Bonus points if they're open late!",
    type: "question",
    authorId: "3",
    communityId: "4",
    upvotes: 234,
    downvotes: 12,
    commentCount: 89,
    isAnswered: true,
    createdAt: new Date("2024-01-15T10:30:00"),
  },
  {
    id: "2",
    title: "Uganda Cranes qualify for AFCON 2025! What a match!",
    content: "What an incredible performance by the boys! That second half was absolutely electric. Kudos to the entire team and coaching staff. Let's discuss the standout moments and what this means for Ugandan football!",
    type: "discussion",
    authorId: "4",
    communityId: "5",
    imageUrl: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&h=400&fit=crop",
    upvotes: 1523,
    downvotes: 23,
    commentCount: 342,
    createdAt: new Date("2024-01-14T21:45:00"),
  },
  {
    id: "3",
    title: "How I built my tech startup from a small room in Ntinda",
    content: "Three years ago, I started coding from a small room with just a laptop and big dreams. Today, we're a team of 15 and serving customers across East Africa. Here's my journey, the challenges I faced, and lessons learned along the way. Happy to answer any questions!",
    type: "discussion",
    authorId: "5",
    communityId: "6",
    upvotes: 892,
    downvotes: 15,
    commentCount: 156,
    createdAt: new Date("2024-01-13T14:20:00"),
  },
  {
    id: "4",
    title: "Traffic on Jinja Road this morning - alternative routes?",
    content: "The jam is insane today near Nakawa. Anyone know what's happening? Looking for alternative routes to get to the city center. Already running late for a meeting!",
    type: "question",
    authorId: "2",
    communityId: "3",
    upvotes: 156,
    downvotes: 8,
    commentCount: 67,
    isAnswered: true,
    createdAt: new Date("2024-01-16T07:45:00"),
  },
  {
    id: "5",
    title: "Free coding bootcamp starting next month - Who's interested?",
    content: "We're organizing a free 3-month coding bootcamp for beginners in Kampala. Will cover web development basics, Python, and career guidance. Sessions will be held on weekends at our hub in Kisementi. Drop a comment if you're interested or know someone who might benefit!",
    type: "discussion",
    authorId: "1",
    communityId: "2",
    upvotes: 678,
    downvotes: 5,
    commentCount: 234,
    createdAt: new Date("2024-01-12T09:00:00"),
  },
  {
    id: "6",
    title: "Hidden gems in Kampala - share your favorite spots",
    content: "Been living in Kampala for 5 years but still discovering new places! What are some hidden gems you've found? Could be restaurants, parks, viewpoints, or any cool spots that most people don't know about.",
    type: "discussion",
    authorId: "2",
    communityId: "1",
    upvotes: 445,
    downvotes: 18,
    commentCount: 189,
    createdAt: new Date("2024-01-11T16:30:00"),
  },
  {
    id: "7",
    title: "Best laptop for students under 2M UGX?",
    content: "I'm starting university next semester and need a reliable laptop for programming and general use. Budget is around 2 million shillings. What would you recommend? Should I buy new or consider refurbished?",
    type: "question",
    authorId: "6",
    communityId: "2",
    upvotes: 234,
    downvotes: 7,
    commentCount: 98,
    isAnswered: true,
    createdAt: new Date("2024-01-10T11:15:00"),
  },
  {
    id: "8",
    title: "The future of mobile money in Uganda - discussion",
    content: "Mobile money has transformed how we handle finances in Uganda. But what's next? With new fintech startups emerging and traditional banks adapting, where do you see this industry going in the next 5 years?",
    type: "discussion",
    authorId: "5",
    communityId: "6",
    upvotes: 567,
    downvotes: 22,
    commentCount: 145,
    createdAt: new Date("2024-01-09T13:45:00"),
  },
]

export const comments: Comment[] = [
  {
    id: "1",
    content: "The one near Wandegeya market is amazing! Been going there for years. Ask for 'Bosco' - he makes the best ones with extra veggies.",
    authorId: "2",
    postId: "1",
    upvotes: 89,
    downvotes: 2,
    isAcceptedAnswer: true,
    createdAt: new Date("2024-01-15T11:00:00"),
  },
  {
    id: "2",
    content: "Try the spot near Makerere gate. Open until midnight and very affordable!",
    authorId: "6",
    postId: "1",
    upvotes: 45,
    downvotes: 3,
    createdAt: new Date("2024-01-15T11:30:00"),
  },
  {
    id: "3",
    content: "What an incredible match! The whole nation was watching. Proud to be Ugandan today!",
    authorId: "1",
    postId: "2",
    upvotes: 234,
    downvotes: 5,
    createdAt: new Date("2024-01-14T22:00:00"),
  },
  {
    id: "4",
    content: "This is so inspiring! Could you share more about how you found your first customers?",
    authorId: "6",
    postId: "3",
    upvotes: 67,
    downvotes: 1,
    createdAt: new Date("2024-01-13T15:00:00"),
  },
  {
    id: "5",
    content: "Started with friends and family, then got our first real customer through a referral. Word of mouth was huge in the beginning!",
    authorId: "5",
    postId: "3",
    parentId: "4",
    upvotes: 89,
    downvotes: 0,
    createdAt: new Date("2024-01-13T15:30:00"),
  },
  {
    id: "6",
    content: "Try using Ntinda-Bukoto road and then cut through Kisementi. Usually faster this time.",
    authorId: "1",
    postId: "4",
    upvotes: 78,
    downvotes: 2,
    isAcceptedAnswer: true,
    createdAt: new Date("2024-01-16T08:00:00"),
  },
  {
    id: "7",
    content: "This is exactly what Uganda needs! Count me in. Will you provide certificates?",
    authorId: "6",
    postId: "5",
    upvotes: 123,
    downvotes: 1,
    createdAt: new Date("2024-01-12T09:30:00"),
  },
  {
    id: "8",
    content: "Yes! We'll provide certificates upon completion. Also helping with job placements.",
    authorId: "1",
    postId: "5",
    parentId: "7",
    upvotes: 156,
    downvotes: 0,
    createdAt: new Date("2024-01-12T10:00:00"),
  },
]

// Helper functions
export function getCommunityBySlug(slug: string): Community | undefined {
  return communities.find((c) => c.slug === slug)
}

export function getCommunityById(id: string): Community | undefined {
  return communities.find((c) => c.id === id)
}

export function getUserById(id: string): User | undefined {
  return users.find((u) => u.id === id)
}

export function getUserByUsername(username: string): User | undefined {
  return users.find((u) => u.username === username)
}

export function getPostById(id: string): Post | undefined {
  return posts.find((p) => p.id === id)
}

export function getPostsByCommunity(communityId: string): Post[] {
  return posts.filter((p) => p.communityId === communityId)
}

export function getPostsByUser(userId: string): Post[] {
  return posts.filter((p) => p.authorId === userId)
}

export function getCommentsByPost(postId: string): Comment[] {
  return comments.filter((c) => c.postId === postId)
}

export function getCommentsByUser(userId: string): Comment[] {
  return comments.filter((c) => c.authorId === userId)
}

export function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + "M"
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + "K"
  }
  return num.toString()
}

export function formatTimeAgo(date: Date): string {
  const now = new Date()
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)
  
  if (diffInSeconds < 60) return "just now"
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`
  if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 604800)}w ago`
  return date.toLocaleDateString()
}

// Current user (mock logged in user)
export const currentUser = users[0]
