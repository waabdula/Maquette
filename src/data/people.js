import { collabs } from '@/data/collabs'
import { artists, posts } from '@/data/posts'

export const accounts = [
  {
    username: 'UMA0126',
    password: 'uma0126',
    name: 'Nemoto Yuuma',
    bio: 'Fantasy illustration. Travellers, dragons and the places they meet.',
    joined: '2025-01-26',
    avatar: 'avatars/UMA0126',
  },
  {
    username: 'tofu',
    password: 'tofu1234',
    name: 'Tofu',
    bio: 'i draw animals and food, sometimes both at once :)',
    joined: '2025-06-02',
  },
  {
    username: 'mossy',
    password: 'mossy1234',
    name: 'Mossy',
    bio: 'Watercolour, rivers and zines. Running the riverside zine this winter.',
    joined: '2024-11-18',
  },
]

const profiles = {
  john_constable: { name: 'John Constable', bio: 'English landscape painter, 1776–1837.' },
  james_gurney: { name: 'James Gurney', bio: 'American painter and illustrator, author of Dinotopia.' },
  tom_lovell: { name: 'Tom Lovell', bio: 'American illustrator, 1909–1997.' },
  fons_heijnsbroek: { name: 'Fons Heijnsbroek', bio: 'Dutch painter.' },
  inkwell: { bio: 'Ink only. Comics, armour, masks.', joined: '2025-01-20' },
  user1111: { bio: 'fanart mostly. currently animating a lantern keeper', joined: '2025-09-09' },
}

for (const { username, password, ...rest } of accounts) profiles[username] = rest

export const avatarOf = (username) => profiles[username]?.avatar ?? 'ui/avatar'

export const isKnown = (username) => artists.includes(username) || username in profiles

export function getPerson(username) {
  if (!isKnown(username)) return null
  const works = posts
    .filter((post) => post.artist === username)
    .sort((a, b) => b.upvotes - a.upvotes)
  return {
    username,
    name: username,
    bio: '',
    avatar: 'ui/avatar',
    ...profiles[username],
    works,
    collabs: collabs.filter((collab) => collab.author === username),
  }
}
