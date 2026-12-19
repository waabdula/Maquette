import { reactive } from 'vue'
import { posts } from '@/data/posts'

export const ANY_STYLE = 'Any style'
export const ANY_LEVEL = 'Any level'
export const STYLES = ['Anime', 'Cartoon', 'Painterly', 'Realistic', 'Ink & line art']
export const LEVELS = ['Beginner', 'Intermediate', 'Advanced']

const hoursAgo = (hours) => new Date(Date.now() - hours * 3600_000).toISOString()

const entries = [
  {
    tag: 'Art-Trades',
    title: 'anyone wanna swap sketches? :)',
    author: 'tofu',
    posted: '2 hours ago',
    body: [
      "anyone up for a swap?? i'll draw your oc, you draw mine :D",
      "i mostly do animals and food but i'll try anything lol",
    ],
    lookingFor: 'Art trade',
    style: 'Cartoon',
    level: ANY_LEVEL,
    pending: [
      {
        user: 'inkwell',
        message: "Hi! Happy to swap. I only work in ink, but I'd love to draw one of your animals.",
        sent: hoursAgo(1),
      },
    ],
    members: ['liverd'],
  },
  {
    tag: 'Art-Trades',
    title: '[Art-Trades] full colour trades, fanart welcome!!',
    author: 'liverd',
    posted: '3 hours ago',
    body: [
      "Hello!! opening a few trade slots this week. sample below so you know what you're getting hehe",
      'fandoms i know: deltarune, bluey, pokemon. hit the button and tell me your idea :)',
    ],
    image: 8,
    lookingFor: 'Art trade',
    style: 'Anime',
    level: 'Intermediate',
    requests: 9,
    members: [],
  },
  {
    tag: 'Collab',
    title: '[Collab] Riverside zine - need 1 more illustrator',
    author: 'mossy',
    posted: '5 hours ago',
    body: [
      'ok so the riverside zine is actually happening!! A5, 24 pages, print run of like 50.',
      'we work in a shared online folder, still need 1 more illustrator. deadline end of january, no pressure tho',
    ],
    lookingFor: 'Illustrator',
    style: 'Painterly',
    level: ANY_LEVEL,
    pending: [
      {
        user: 'inkwell',
        message: 'Hi, I do ink illustrations and have made two small zines before. January works for me.',
        sent: hoursAgo(4),
      },
      {
        user: 'user1111',
        message: 'hii i love rivers!! i can do one page, my stuff is mostly cartoony tho, hope thats ok',
        sent: hoursAgo(2),
      },
    ],
    members: ['tofu'],
  },
  {
    tag: 'Other',
    title: 'Paint-along buddy for the weekends?',
    author: 'bard_rock',
    posted: 'yesterday',
    body: [
      "Hi. I post a reference photo every Saturday and paint it over the weekend. Anyone want to paint the same one and share results on Sunday?",
      "All online, any medium :)",
    ],
    image: 7,
    lookingFor: 'Paint-along partner',
    style: 'Painterly',
    level: ANY_LEVEL,
    requests: 2,
    members: [],
  },
  {
    tag: 'Collab',
    title: '4-panel relay is back!! round 2',
    author: 'inkwell',
    posted: 'yesterday',
    body: [
      'Round 1 went great, thanks everyone.,',
      'Same rules: draw one panel, upload it to the thread, no peeking at the ending.',
    ],
    lookingFor: 'Comic artist',
    style: 'Ink & line art',
    level: 'Intermediate',
    requests: 11,
    members: ['UMA0126', 'user1111'],
  },
  {
    tag: 'Art-Trades',
    title: '[art trade] greyscale bust swap',
    author: 'oblique_lane',
    posted: '2 days ago',
    body: [
      'Hi! Doing greyscale busts only atm, practising values.',
      'will trade for basically anything, tf2 characters get priority ngl :)',
    ],
    image: 9,
    lookingFor: 'Art trade',
    style: 'Realistic',
    level: ANY_LEVEL,
    requests: 5,
    members: [],
  },
  {
    tag: 'Collab',
    title: 'help me make a tiny paper theatre animation pls',
    author: 'user1111',
    posted: '3 days ago',
    body: [
      'making a tiny cut-out animation for fun!! its about a lantern keeper',
      'need someone to design the characters?? i can do the animating part',
    ],
    lookingFor: 'Character artist',
    style: 'Cartoon',
    level: 'Beginner',
    requests: 3,
    members: ['mossy'],
  },
  {
    tag: 'Collab',
    title: 'fantasy bestiary, one creature each',
    author: 'UMA0126',
    posted: '4 days ago',
    body: [
      'Hi! putting together a small online bestiary. each artist designs one creature and writes a short entry for it.',
      'pages go up on my portfolio every friday :) need a few more creature designers',
    ],
    image: 14,
    lookingFor: 'Creature designer',
    style: ANY_STYLE,
    level: 'Intermediate',
    pending: [
      {
        user: 'tofu',
        message: 'can i do a food creature?? like a dumpling that guards a forest :D i can have it done in a week',
        sent: hoursAgo(26),
      },
      {
        user: 'mossy',
        message: "Hello! I'd like to paint a river spirit in watercolour. Happy to write the entry too.",
        sent: hoursAgo(9),
      },
    ],
    members: ['inkwell', 'user1111'],
  },
]

export const collabs = reactive(
  entries.map((entry, i) => ({
    requests: 0,
    pending: [],
    ...entry,
    id: i + 1,
    image: entry.image ? posts.find((post) => post.id === entry.image) : null,
    closed: false,
  })),
)

export const collabTags = [...new Set(collabs.map((collab) => collab.tag))]

export function addCollab(collab) {
  const id = Math.max(...collabs.map((other) => other.id)) + 1
  collabs.unshift({
    ...collab,
    id,
    posted: 'just now',
    requests: 0,
    pending: [],
    members: [],
    closed: false,
  })
  return id
}
