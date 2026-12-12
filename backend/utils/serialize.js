export function serializePublicUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    role: user.role,
    location: user.location || '',
    farmName: user.farmName || '',
    bio: user.bio || '',
  }
}

export function serializeCurrentUser(user) {
  return {
    ...serializePublicUser(user),
    email: user.email,
    following: (user.following || []).map((person) => (
      typeof person === 'object' && person._id
        ? serializePublicUser(person)
        : { id: String(person) }
    )),
  }
}

export function relativeTime(date) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 60000))
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hr${hours === 1 ? '' : 's'} ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`
  return new Date(date).toLocaleDateString()
}
