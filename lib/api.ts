import type { Category, Comment, Community, Notification, Post, ProfileData, User } from "@/lib/types"
import { API_BASE_URL, getAuthToken } from "@/lib/auth"

const DEV_USER_ENABLED = process.env.NEXT_PUBLIC_ENABLE_DEV_USER === "true"

type ApiUser = {
  id: number | string
  username: string
  first_name?: string
  last_name?: string
  display_name?: string
  avatar?: string
  bio?: string
  location?: string
  website?: string
  activity_visibility?: "public" | "hidden"
}

type ApiCommunity = {
  id: number | string
  name: string
  community_url: string
  slug: string
  description: string
  country: string
  rules: string[]
  category: string
  visibility: "public" | "private"
  join_policy: "open" | "approval"
  profile_image?: string | null
  cover_image?: string | null
  member_count: number
  post_count: number
  created_at: string
  owner: ApiUser
  members: ApiUser[]
  moderators: ApiUser[]
  admins?: ApiUser[]
}

type ApiImage = { id: number | string; image: string | null }
type ApiPost = {
  id: number | string
  slug: string
  community: number | string
  post_type: "discussion" | "question"
  title: string
  content: string
  author: ApiUser
  images: ApiImage[]
  created_at: string
  upvotes: number
  downvotes: number
  score: number
  my_vote: number
  comment_count: number
  accepted_answer?: number | string | null
  is_answered?: boolean
  comments?: ApiComment[]
}
type ApiReply = {
  id: number | string
  comment: number | string
  content: string
  author: ApiUser
  parent_reply: number | string | null
  replies: ApiReply[]
  upvotes: number
  downvotes: number
  my_vote: number
  created_at: string
}
type ApiComment = {
  id: number | string
  post: number | string
  content: string
  author: ApiUser
  replies: ApiReply[]
  upvotes: number
  downvotes: number
  my_vote: number
  created_at: string
  is_accepted_answer?: boolean
  post_title?: string
  post_slug?: string
}
type ApiProfile = {
  user: ApiUser & {
    date_joined: string
    followers_count: number
    following_count: number
    is_following: boolean
  }
  posts: ApiPost[]
  comments: ApiComment[]
  communities: ApiCommunity[]
}
type ApiJoinRequest = {
  id: number | string
  user_id: number | string
  username: string
  created_at: string
}
type ApiNotification = {
  id: number | string
  notification_type: string
  message: string
  actor: ApiUser | null
  target_type: string | null
  target_id: number | string | null
  target_url: string | null
  is_read: boolean
  created_at: string
  read_at: string | null
}
type ApiList<T> = T[] | { results: T[]; next: string | null }

const replyClientId = (id: number | string) => `reply:${id}`
const replyApiId = (id: string) => id.startsWith("reply:") ? id.slice("reply:".length) : id

const categoryMap: Record<string, Category> = {
  TECH: "Technology",
  SPORTS: "Sports",
  NEWS: "News",
  CULTURE: "Culture",
  BUSINESS: "Business",
  ENTERTAINMENT: "Entertainment",
  LIFESTYLE: "Lifestyle",
  SOCIAL: "Social",
  PROFESSIONAL: "Professional",
  HOBBY: "Hobbies & Interests",
  HEALTH: "Health & Wellness",
  EDUCATION: "Education",
  OTHER: "Other",
}

const categoryCodes: Record<Category, string> = {
  Technology: "TECH",
  Sports: "SPORTS",
  News: "NEWS",
  Culture: "CULTURE",
  Business: "BUSINESS",
  Entertainment: "ENTERTAINMENT",
  Lifestyle: "LIFESTYLE",
  Social: "SOCIAL",
  Professional: "PROFESSIONAL",
  "Hobbies & Interests": "HOBBY",
  Education: "EDUCATION",
  "Health & Wellness": "HEALTH",
  Other: "OTHER",
}

function mapUser(user: ApiUser): User {
  return {
    id: String(user.id),
    username: user.username,
    displayName: user.username,
    avatar: user.avatar || "/meetula-default-avatar.png",
    bio: user.bio ?? "",
    karma: 0,
    joinedAt: new Date(0),
    location: user.location ?? "",
    website: user.website ?? "",
    activityVisibility: user.activity_visibility ?? "public",
  }
}

function mapNotification(notification: ApiNotification): Notification {
  return {
    id: String(notification.id),
    type: notification.notification_type,
    message: notification.message,
    actor: notification.actor ? mapUser(notification.actor) : null,
    targetType: notification.target_type,
    targetId: notification.target_id == null ? null : String(notification.target_id),
    targetUrl: notification.target_url,
    isRead: notification.is_read,
    createdAt: new Date(notification.created_at),
    readAt: notification.read_at ? new Date(notification.read_at) : null,
  }
}

export function mapCommunity(data: ApiCommunity): Community {
  const moderatorsById = new Map<string, ApiUser>()
  for (const moderator of data.moderators) {
    moderatorsById.set(String(moderator.id), moderator)
  }
  // The creator is always a moderator. Keeping the owner in this derived list
  // also makes existing communities work while the backend is updated.
  moderatorsById.set(String(data.owner.id), data.owner)
  const moderators = Array.from(moderatorsById.values())
  const adminsById = new Map<string, ApiUser>()
  for (const admin of data.admins ?? []) {
    adminsById.set(String(admin.id), admin)
  }
  adminsById.set(String(data.owner.id), data.owner)
  const admins = Array.from(adminsById.values())

  return {
    id: String(data.id),
    name: data.name,
    slug: data.slug,
    description: data.description,
    country: data.country ?? "",
    rules: data.rules ?? [],
    icon: "🌍",
    memberCount: data.member_count,
    category: categoryMap[data.category] ?? "Culture",
    createdAt: new Date(data.created_at),
    coverImage: data.cover_image ?? undefined,
    banner: data.cover_image ?? undefined,
    profileImage: data.profile_image ?? undefined,
    visibility: data.visibility,
    joinPolicy: data.join_policy,
    ownerId: String(data.owner.id),
    adminIds: admins.map((admin) => String(admin.id)),
    moderatorIds: moderators.map((moderator) => String(moderator.id)),
    members: data.members.map(mapUser),
    moderators: moderators.map(mapUser),
    admins: admins.map(mapUser),
    owner: mapUser(data.owner),
    postCount: data.post_count,
  }
}

function mapPost(data: ApiPost, community?: Community): Post {
  const imageUrls = data.images.map((image) => image.image).filter((image): image is string => Boolean(image))
  return {
    id: String(data.id),
    slug: data.slug,
    title: data.title,
    content: data.content,
    type: data.post_type,
    authorId: String(data.author.id),
    author: mapUser(data.author),
    communityId: String(data.community),
    community,
    imageUrls,
    imageUrl: imageUrls[0],
    upvotes: data.upvotes,
    downvotes: data.downvotes,
    myVote: data.my_vote,
    commentCount: data.comment_count,
    isAnswered: data.is_answered ?? data.accepted_answer != null,
    acceptedAnswerId: data.accepted_answer == null ? undefined : String(data.accepted_answer),
    createdAt: new Date(data.created_at),
  }
}

function mapReply(reply: ApiReply, postId: string, rootCommentId: string): Comment[] {
  const mapped: Comment = {
    id: replyClientId(reply.id),
    content: reply.content,
    authorId: String(reply.author.id),
    author: mapUser(reply.author),
    postId,
    parentId: reply.parent_reply == null ? rootCommentId : replyClientId(reply.parent_reply),
    upvotes: reply.upvotes,
    downvotes: reply.downvotes,
    myVote: reply.my_vote,
    createdAt: new Date(reply.created_at),
  }
  return [mapped, ...reply.replies.flatMap((child) => mapReply(child, postId, rootCommentId))]
}

export function mapComments(comments: ApiComment[]): Comment[] {
  return comments.flatMap((comment) => {
    const root: Comment = {
      id: String(comment.id),
      content: comment.content,
      authorId: String(comment.author.id),
      author: mapUser(comment.author),
      postId: String(comment.post),
      upvotes: comment.upvotes,
      downvotes: comment.downvotes,
      myVote: comment.my_vote,
      createdAt: new Date(comment.created_at),
      isAcceptedAnswer: comment.is_accepted_answer ?? false,
      postTitle: comment.post_title,
      postSlug: comment.post_slug,
    }
    return [root, ...comment.replies.flatMap((reply) => mapReply(reply, root.postId, root.id))]
  })
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  if (!(init.body instanceof FormData)) headers.set("Content-Type", "application/json")
  const token = getAuthToken()
  if (token) headers.set("Authorization", `Token ${token}`)
  if (DEV_USER_ENABLED) headers.set("X-Development-User", "enabled")

  let response: Response
  try {
    response = await fetch(path.startsWith("http") ? path : `${API_BASE_URL}${path}`, {
      ...init,
      headers,
      cache: "no-store",
    })
  } catch {
    throw new Error(`Could not connect to the backend at ${API_BASE_URL}. Start Django or set NEXT_PUBLIC_API_URL.`)
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null) as Record<string, unknown> | null
    const validationMessages = body
      ? Object.entries(body)
        .map(([field, value]) => `${field}: ${Array.isArray(value) ? value.join(", ") : String(value)}`)
        .join(" ")
      : ""
    throw new Error(validationMessages || `Backend request failed (${response.status} ${response.statusText}).`)
  }
  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

async function getAll<T>(path: string): Promise<T[]> {
  const results: T[] = []
  let next: string | null = path
  while (next) {
    const data: ApiList<T> = await request<ApiList<T>>(next)
    if (Array.isArray(data)) {
      results.push(...data)
      next = null
    } else {
      results.push(...data.results)
      next = data.next
    }
  }
  return results
}

function toQueryString(values: Record<string, string | undefined>): string {
  const query = new URLSearchParams()
  Object.entries(values).forEach(([key, value]) => {
    if (value) query.set(key, value)
  })
  const value = query.toString()
  return value ? `?${value}` : ""
}

export async function getNotifications(): Promise<Notification[]> {
  const data = await getAll<ApiNotification>("/notifications/")
  return data.map(mapNotification)
}

export function getNotificationUnreadCount(): Promise<{ unread_count: number }> {
  return request("/notifications/unread_count/")
}

export async function markNotificationRead(id: string): Promise<Notification> {
  const data = await request<ApiNotification>(`/notifications/${encodeURIComponent(id)}/read/`, {
    method: "POST",
  })
  return mapNotification(data)
}

export function markAllNotificationsRead(): Promise<{ marked_read: number }> {
  return request("/notifications/read_all/", { method: "POST" })
}

export async function getCommunities(search?: string): Promise<Community[]> {
  const data = await getAll<ApiCommunity>(`/communities/${toQueryString({ search })}`)
  return data.map(mapCommunity)
}

export async function getCommunity(slug: string): Promise<Community> {
  const data = await request<ApiCommunity>(`/communities/${encodeURIComponent(slug)}/`)
  return mapCommunity(data)
}

export async function getProfile(username: string): Promise<ProfileData> {
  const data = await request<ApiProfile>(`/profiles/${encodeURIComponent(username)}/`)
  const communities = data.communities.map(mapCommunity)
  const communitiesById = new Map(communities.map((community) => [community.id, community]))

  return {
    user: {
      ...mapUser(data.user),
      joinedAt: new Date(data.user.date_joined),
      followersCount: data.user.followers_count,
      followingCount: data.user.following_count,
      isFollowing: data.user.is_following,
    },
    posts: data.posts.map((post) => mapPost(post, communitiesById.get(String(post.community)))),
    comments: mapComments(data.comments),
    communities,
    followersCount: data.user.followers_count,
    followingCount: data.user.following_count,
    isFollowing: data.user.is_following,
  }
}

export async function setUserFollow(username: string, following: boolean): Promise<{
  following: boolean
  followers_count: number
  following_count: number
}> {
  return request(`/profiles/${encodeURIComponent(username)}/follow/`, {
    method: following ? "POST" : "DELETE",
  })
}

export async function createCommunity(input: {
  name: string
  slug: string
  description: string
  country: string
  rules: string[]
  category: Category
  visibility: "public" | "private"
  joinPolicy: "open" | "approval"
  profileImage?: File
  coverImage?: File
}): Promise<Community> {
  const body = new FormData()
  body.set("name", input.name)
  body.set("community_url", `c/${input.slug}`)
  body.set("description", input.description)
  body.set("country", input.country)
  body.set("category", categoryCodes[input.category])
  body.set("visibility", input.visibility)
  body.set("join_policy", input.joinPolicy)
  input.rules.forEach((rule, index) => body.set(`rules[${index}]`, rule))
  if (input.profileImage) body.set("profile_image", input.profileImage)
  if (input.coverImage) body.set("cover_image", input.coverImage)

  const data = await request<ApiCommunity>("/communities/", {
    method: "POST",
    body,
  })

  const community = mapCommunity(data)
  const ownerIsModerator = data.moderators.some(
    (moderator) => String(moderator.id) === String(data.owner.id),
  )
  if (!ownerIsModerator && community.ownerId) {
    try {
      return await addModerator(community.slug, community.ownerId)
    } catch {
      // Keep the create flow usable if the backend cannot persist the role yet.
      // mapCommunity still exposes the owner as a moderator in the UI.
    }
  }
  return community
}

export async function updateCommunity(slug: string, input: {
  name: string
  description: string
  country: string
  rules: string[]
  visibility: "public" | "private"
  joinPolicy: "open" | "approval"
  profileImage?: File
  coverImage?: File
}): Promise<Community> {
  const body = new FormData()
  body.set("name", input.name)
  body.set("description", input.description)
  body.set("country", input.country)
  body.set("visibility", input.visibility)
  body.set("join_policy", input.joinPolicy)
  if (input.rules.length === 0) {
    body.set("rules", JSON.stringify([]))
  } else {
    input.rules.forEach((rule, index) => body.set(`rules[${index}]`, rule))
  }
  if (input.profileImage) body.set("profile_image", input.profileImage)
  if (input.coverImage) body.set("cover_image", input.coverImage)

  const data = await request<ApiCommunity>(`/communities/${encodeURIComponent(slug)}/`, {
    method: "PATCH",
    body,
  })
  return mapCommunity(data)
}

export async function joinCommunity(slug: string): Promise<{ detail: string; status?: string }> {
  return request(`/communities/${encodeURIComponent(slug)}/join/`, { method: "POST", body: "{}" })
}

export async function leaveCommunity(slug: string): Promise<{ detail: string }> {
  return request(`/communities/${encodeURIComponent(slug)}/leave/`, { method: "POST", body: "{}" })
}

export async function transferCommunityOwnership(slug: string, userId: string): Promise<Community> {
  const data = await request<ApiCommunity>(
    `/communities/${encodeURIComponent(slug)}/transfer-ownership/`,
    {
      method: "POST",
      body: JSON.stringify({ user_id: userId }),
    },
  )
  return mapCommunity(data)
}

async function ensureMembership(slug: string): Promise<void> {
  try {
    await joinCommunity(slug)
  } catch (error) {
    if (!(error instanceof Error) || !error.message.includes("already a member")) throw error
  }
}

export async function getJoinRequests(slug: string): Promise<ApiJoinRequest[]> {
  return request(`/communities/${encodeURIComponent(slug)}/join_requests/`)
}

export async function decideJoinRequest(slug: string, userId: string, decision: "approve" | "reject"): Promise<void> {
  await request(`/communities/${encodeURIComponent(slug)}/join_requests/`, {
    method: "POST",
    body: JSON.stringify({ user_id: userId, decision }),
  })
}

export async function getCommunityPosts(communityId: string): Promise<Post[]> {
  const data = await getAll<ApiPost>(`/posts/?community=${encodeURIComponent(communityId)}&ordering=-created_at`)
  return data.map((post) => mapPost(post))
}

export async function getPosts(search?: string, ordering = "-created_at"): Promise<Post[]> {
  const [data, communities] = await Promise.all([
    getAll<ApiPost>(`/posts/${toQueryString({ search, ordering })}`),
    getCommunities(),
  ])
  const byId = new Map(communities.map((community) => [community.id, community]))
  return data.map((post) => mapPost(post, byId.get(String(post.community))))
}

export async function getPost(slug: string): Promise<Post> {
  const data = await request<ApiPost>(`/posts/${encodeURIComponent(slug)}/`)
  const communities = await getCommunities()
  return mapPost(data, communities.find((community) => community.id === String(data.community)))
}

export async function createPost(input: {
  communityId: string
  communitySlug: string
  type: "discussion" | "question"
  title: string
  content: string
  images: File[]
}): Promise<Post> {
  await ensureMembership(input.communitySlug)
  const body = new FormData()
  body.set("community", input.communityId)
  body.set("post_type", input.type)
  body.set("title", input.title)
  body.set("content", input.content)
  input.images.forEach((image) => body.append("uploaded_images", image))
  const data = await request<ApiPost>("/posts/", { method: "POST", body })
  return mapPost(data)
}

export async function updatePost(slug: string, input: { title: string; content: string }): Promise<Post> {
  const data = await request<ApiPost>(`/posts/${encodeURIComponent(slug)}/`, {
    method: "PATCH",
    body: JSON.stringify(input),
  })
  return mapPost(data)
}

export async function setAcceptedAnswer(postId: string, commentId?: string): Promise<void> {
  const path = `/posts/${encodeURIComponent(postId)}/accept-answer/`
  if (commentId) {
    await request(path, {
      method: "POST",
      body: JSON.stringify({ comment_id: commentId }),
    })
    return
  }
  await request(path, { method: "DELETE" })
}

export async function getPostComments(postId: string): Promise<Comment[]> {
  const data = await getAll<ApiComment>(`/comments/?post=${encodeURIComponent(postId)}&ordering=created_at`)
  return mapComments(data)
}

export async function createComment(postId: string, content: string, communitySlug: string): Promise<Comment> {
  await ensureMembership(communitySlug)
  const data = await request<ApiComment>("/comments/", {
    method: "POST",
    body: JSON.stringify({ post: postId, content }),
  })
  return mapComments([data])[0]
}

export async function createReply(commentId: string, content: string, communitySlug: string, parentReplyId?: string): Promise<Comment> {
  await ensureMembership(communitySlug)
  const data = await request<ApiReply>("/replies/", {
    method: "POST",
    body: JSON.stringify({
      comment: commentId,
      content,
      ...(parentReplyId ? { parent_reply: replyApiId(parentReplyId) } : {}),
    }),
  })
  return {
    id: replyClientId(data.id),
    content: data.content,
    authorId: String(data.author.id),
    author: mapUser(data.author),
    postId: String(data.comment),
    parentId: data.parent_reply == null ? String(data.comment) : replyClientId(data.parent_reply),
    upvotes: data.upvotes,
    downvotes: data.downvotes,
    myVote: data.my_vote,
    createdAt: new Date(data.created_at),
  }
}

export async function deleteComment(commentId: string): Promise<void> {
  await request(`/comments/${encodeURIComponent(commentId)}/`, { method: "DELETE" })
}

export async function deletePost(postId: string): Promise<void> {
  await request(`/posts/${encodeURIComponent(postId)}/`, { method: "DELETE" })
}

export async function updateComment(commentId: string, content: string): Promise<void> {
  await request(`/comments/${encodeURIComponent(commentId)}/`, {
    method: "PATCH",
    body: JSON.stringify({ content }),
  })
}

export async function deleteReply(replyId: string): Promise<void> {
  await request(`/replies/${encodeURIComponent(replyApiId(replyId))}/`, { method: "DELETE" })
}

export async function updateReply(replyId: string, content: string): Promise<void> {
  await request(`/replies/${encodeURIComponent(replyApiId(replyId))}/`, {
    method: "PATCH",
    body: JSON.stringify({ content }),
  })
}

export async function voteComment(commentId: string, value: -1 | 0 | 1): Promise<{ score: number; my_vote: number }> {
  return request(`/comments/${encodeURIComponent(commentId)}/vote/`, {
    method: "POST",
    body: JSON.stringify({ value }),
  })
}

export async function voteReply(replyId: string, value: -1 | 0 | 1): Promise<{ score: number; my_vote: number }> {
  return request(`/replies/${encodeURIComponent(replyApiId(replyId))}/vote/`, {
    method: "POST",
    body: JSON.stringify({ value }),
  })
}

export async function votePost(postId: string, value: -1 | 0 | 1): Promise<{ score: number; my_vote: number }> {
  return request(`/posts/${encodeURIComponent(postId)}/vote/`, {
    method: "POST",
    body: JSON.stringify({ value }),
  })
}

export async function addModerator(slug: string, userId: string): Promise<Community> {
  const data = await request<ApiCommunity>(`/communities/${encodeURIComponent(slug)}/moderators/`, {
    method: "POST",
    body: JSON.stringify({ user_id: userId }),
  })
  return mapCommunity(data)
}

export async function removeModerator(slug: string, userId: string): Promise<void> {
  await request(`/communities/${encodeURIComponent(slug)}/moderators/`, {
    method: "DELETE",
    body: JSON.stringify({ user_id: userId }),
  })
}

export async function getBlockedCommunityMembers(slug: string): Promise<User[]> {
  const users = await request<ApiUser[]>(
    `/communities/${encodeURIComponent(slug)}/blocked-members/`,
  )
  return users.map(mapUser)
}

export async function blockCommunityMember(slug: string, userId: string): Promise<void> {
  await request(`/communities/${encodeURIComponent(slug)}/blocked-members/`, {
    method: "POST",
    body: JSON.stringify({ user_id: userId }),
  })
}

export async function unblockCommunityMember(slug: string, userId: string): Promise<void> {
  await request(`/communities/${encodeURIComponent(slug)}/blocked-members/`, {
    method: "DELETE",
    body: JSON.stringify({ user_id: userId }),
  })
}
