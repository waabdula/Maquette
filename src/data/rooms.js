import { reactive } from 'vue'

const system = (id, day, text) => ({ id, day, system: true, text })
const say = (id, day, time, author, text, extra = {}) => ({ id, day, time, author, text, ...extra })

const premade = {
  8: [
    system('b1', 'Monday', 'UMA0126 started this collab'),
    system('b2', 'Monday', 'inkwell joined'),
    say('b3', 'Monday', '20:14', 'UMA0126', 'Hi hi! welcome :) quick rules: one creature each, a page is the drawing + ~100 words of lore. pages go up fridays'),
    say('b4', 'Monday', '20:31', 'inkwell', "Got it. Can mine be ink only? I don't really do colour."),
    say('b5', 'Monday', '20:33', 'UMA0126', "yes!! ink is perfect, honestly it'll look great next to the painted ones", { replyTo: 'b4' }),
    system('b6', 'Yesterday', 'user1111 joined'),
    say('b7', 'Yesterday', '11:02', 'user1111', 'hiii thanks for letting me in!! can i do a lantern creature? its kind of my thing rn'),
    say('b8', 'Yesterday', '11:20', 'UMA0126', 'a lantern creature sounds so good. go for it', { replyTo: 'b7' }),
    say('b9', 'Today', '09:40', 'UMA0126', 'first page draft. the storm dragon, lore still WIP', { image: 'posts/post-14' }),
    say('b10', 'Today', '10:05', 'inkwell', 'The silhouette against the clouds is great. Lore idea: it only wakes when lightning hits the same peak twice.', { replyTo: 'b9' }),
    say('b11', 'Today', '10:07', 'UMA0126', 'STEALING THAT, thank you', { replyTo: 'b10' }),
    say('b12', 'Today', '12:48', 'user1111', 'lantern guy sketch coming tonight, promise :)'),
  ],
  5: [
    system('r1', 'Last week', 'inkwell started this collab'),
    system('r2', 'Last week', 'UMA0126 and user1111 joined'),
    say('r3', 'Last week', '19:00', 'inkwell', 'Welcome to round 2. Order: inkwell → UMA0126 → user1111 → inkwell. One panel each, 3 days per turn.'),
    say('r4', 'Last week', '19:12', 'user1111', 'omg im last before the ending?? no pressure lol'),
    say('r5', 'Yesterday', '21:30', 'inkwell', "Panel 1 is up. A traveller finds a door in the middle of a field. That's all you get."),
    say('r6', 'Yesterday', '22:04', 'UMA0126', "oh I have ideas. here's my rough for panel 2, he's the traveller walking up to it", { replyTo: 'r5', image: 'posts/post-13' }),
    say('r7', 'Yesterday', '22:10', 'inkwell', 'Love the gear on him. Keep the door just out of frame?', { replyTo: 'r6' }),
    say('r8', 'Today', '08:15', 'UMA0126', 'yep, door off-panel, just his shadow on it', { replyTo: 'r7' }),
    say('r9', 'Today', '08:30', 'user1111', "i NEED to know what's behind the door :')"),
  ],
}

const rooms = reactive({})

export function roomFor(collab) {
  if (!rooms[collab.id]) {
    rooms[collab.id] = premade[collab.id] ?? [
      system(`${collab.id}-start`, 'Today', `${collab.author} started this collab`),
    ]
  }
  return rooms[collab.id]
}

let count = 0

export function post(collab, message) {
  const now = new Date()
  roomFor(collab).push({
    id: `new-${++count}`,
    day: 'Today',
    time: now.toTimeString().slice(0, 5),
    ...message,
  })
}

export const announce = (collab, text) =>
  roomFor(collab).push(system(`sys-${++count}`, 'Today', text))
