import { computed } from 'vue'
import { useAuth } from '@/composables/useAuth'
import { useStorage } from '@/composables/useStorage'
import { collabs } from '@/data/collabs'
import { announce } from '@/data/rooms'

const requests = useStorage('collab-requests', [])
requests.value = requests.value.filter(({ id }) => collabs.some((collab) => collab.id === id))

const { user } = useAuth()

const me = () => user.value?.username

function statusOf(collab) {
  if (!me()) return 'guest'
  if (collab.author === me()) return 'author'
  if (collab.members.includes(me())) return 'member'
  const request = requestOf(collab)
  if (request) return request.declined ? 'declined' : 'waiting'
  return 'open'
}

const allRequests = (collab) => [
  ...collab.pending,
  ...requests.value.filter((request) => request.id === collab.id),
]

const requestOf = (collab) => allRequests(collab).find((request) => request.user === me())

const requestsFor = (collab) => allRequests(collab).filter((request) => !request.declined)

const requestCount = (collab) => collab.requests + requestsFor(collab).length

function removeRequest(collab, username) {
  collab.pending = collab.pending.filter((request) => request.user !== username)
  requests.value = requests.value.filter(
    (request) => !(request.id === collab.id && request.user === username),
  )
}

function sendRequest(collab, message) {
  removeRequest(collab, me())
  requests.value.push({ id: collab.id, user: me(), message, sent: new Date().toISOString() })
}

const cancelRequest = (collab) => removeRequest(collab, me())

function accept(collab, username) {
  removeRequest(collab, username)
  collab.members.push(username)
  announce(collab, `${username} joined`)
}

function decline(collab, username) {
  requestsFor(collab).find((request) => request.user === username).declined = true
}

function kick(collab, username) {
  collab.members.splice(collab.members.indexOf(username), 1)
  announce(collab, `${me()} removed ${username}`)
}

function leave(collab) {
  collab.members.splice(collab.members.indexOf(me()), 1)
  announce(collab, `${me()} left`)
}

function close(collab) {
  collab.closed = true
  announce(collab, `${me()} closed this collab`)
}

const mine = computed(() => ({
  waiting: collabs.filter((collab) => ['waiting', 'declined'].includes(statusOf(collab))),
  authored: collabs.filter((collab) => statusOf(collab) === 'author'),
  joined: collabs.filter((collab) => statusOf(collab) === 'member'),
}))

export const useCollabs = () => ({
  statusOf,
  requestOf,
  requestsFor,
  requestCount,
  sendRequest,
  cancelRequest,
  accept,
  decline,
  kick,
  leave,
  close,
  mine,
})
