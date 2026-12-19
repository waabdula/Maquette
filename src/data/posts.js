import { reactive } from 'vue'

const entries = [
  ['Ink landscape', 'fons_heijnsbroek', 'ink traditional landscape outside', 91, '1070×858', '2026-12-08T21:47+01:00', 'Europe/Amsterdam', 'A river path laid down in brush and wash.', [['mossy', 'So much space in so few strokes.']]],
  ['Ironing day', 'tom_lovell', 'traditional character illustration', 64, '499×657', '2026-12-09T07:12-05:00', 'America/New_York', 'Mid-century magazine illustration, signed in the lower right corner.', []],
  ['Marnie and Morpeko', 'kurumitsu', 'digital fanart character', 148, '611×868', '2026-12-10T23:58+09:00', 'Asia/Tokyo', 'Fan art of Marnie and Morpeko from Pokémon.', [['tofu', 'Those colours!']]],
  ['Sketching in the field', 'james_gurney', 'traditional character outside', 120, '755×646', '2026-12-11T06:05-05:00', 'America/New_York', 'An artist at work outdoors.', [['inkwell', 'Now I want to go out and paint.']]],
  ['Wivenhoe Park, Essex', 'john_constable', 'traditional landscape outside', 133, '1412×767', '2026-12-12T14:31+00:00', 'Europe/London', 'Oil on canvas, 1816.', []],
  ['Shared umbrella', 'von.grechii', 'digital character outside rain', 102, '1254×1541', '2026-12-13T16:09+08:00', 'Asia/Singapore', 'Two friends walking through the rain under one umbrella.', [['mossy', 'The light on the wet ground is lovely.']]],
  ['Thaw by the farmhouse', 'bard_rock', 'traditional landscape outside', 97, '1263×841', '2026-12-14T08:53-06:00', 'America/Chicago', 'Late snow melting off the field below an old white farmhouse.', [['mossy', 'You can almost hear the mud.']]],
  ['Sitting on the porch', 'liverd', 'digital fanart character animal', 156, '654×828', '2026-12-14T19:22+07:00', 'Asia/Jakarta', 'Two pups waiting for something to happen.', [['tofu', 'The little finger on the chin, I love it.']]],
  ['Heavy', 'oblique_lane', 'digital fanart character', 112, '850×915', '2026-12-15T11:04+11:00', 'Australia/Sydney', 'Greyscale study of the big guy, mostly an excuse to paint the ammo belt.', [['inkwell', 'Those values are so clean.']]],
  ['Joseph Oda', 'sima_nozomu', 'digital fanart character ink', 124, '500×780', '2026-12-15T22:41+09:00', 'Asia/Tokyo', 'Joseph from Psycho Break, in red, black and white.', []],
  ['Rendang', 'liverd', 'digital fanart comic', 88, '1024×1074', '2026-12-16T12:17+07:00', 'Asia/Jakarta', 'A two-panel comic about the most important ingredient.', [['tofu', 'Biar lebih sehat :3'], ['user1111', 'This is so real.']]],
  ['V1', 'blue_jacket_rain', 'digital fanart character rain', 109, '850×478', '2026-12-16T03:36-08:00', 'America/Los_Angeles', 'V1 under a red downpour.', [['inkwell', 'That palette is loud in the best way.']]],
  ['Wanderer', 'UMA0126', 'digital fantasy character', 131, '850×1202', '2026-12-17T09:08+09:00', 'Asia/Tokyo', 'A traveller heading out with everything he owns strapped to his back.', [['inkwell', 'The shapes in the coat are so satisfying.'], ['tofu', 'his hair!!']]],
  ['Bone dragon', 'UMA0126', 'digital fantasy creature', 118, '850×601', '2026-12-17T13:26+09:00', 'Asia/Tokyo', 'Something old waking up in the storm.', [['mossy', 'That splash of blue in the clouds.']]],
  ['The hoard', 'UMA0126', 'digital fantasy creature character', 167, '850×1202', '2026-12-17T16:52+09:00', 'Asia/Tokyo', 'She found the dragon before she found the gold.', [['user1111', 'the light coming down from the top omg'], ['liverd', 'Scale on this is amazing']]],
]

export const posts = reactive(
  entries.map(
    ([title, artist, tags, upvotes, size, uploaded, timeZone, description, comments], i) => ({
      id: i + 1,
      image: `posts/post-${String(i + 1).padStart(2, '0')}`,
      title,
      artist,
      tags: tags.split(' '),
      upvotes,
      size,
      uploaded,
      timeZone,
      description,
      comments: comments.map(([author, text]) => ({ author, text })),
    }),
  ),
)

export const tagCounts = reactive({})
export const tags = reactive([])
export const artists = reactive([])

function recount() {
  const counts = {}
  for (const tag of posts.flatMap((post) => post.tags)) counts[tag] = (counts[tag] ?? 0) + 1
  Object.assign(tagCounts, counts)
  tags.splice(0, tags.length, ...Object.keys(counts).sort((a, b) => counts[b] - counts[a] || a.localeCompare(b)))
  artists.splice(0, artists.length, ...new Set(posts.map((post) => post.artist)))
}
recount()

export function addPost(post) {
  const id = Math.max(...posts.map((item) => item.id)) + 1
  posts.push({ ...post, id, upvotes: 0, comments: [] })
  recount()
  return id
}
