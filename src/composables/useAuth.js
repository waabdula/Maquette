import { computed } from 'vue'
import { useStorage } from '@/composables/useStorage'
import { accounts, avatarOf } from '@/data/people'

const session = useStorage('session', null)
const edits = useStorage('profile-edits', {})

const user = computed(() => {
  const account = accounts.find(({ username }) => username === session.value)
  if (!account) return null
  const { password, ...profile } = account
  return { ...profile, avatar: avatarOf(account.username), ...edits.value[account.username] }
})

function login(username, password) {
  const name = username.trim().toLowerCase()
  const account = accounts.find((item) => item.username.toLowerCase() === name)
  if (!account || account.password !== password) return false
  session.value = account.username
  return true
}

function logout() {
  session.value = null
}

function updateProfile(changes) {
  edits.value[session.value] = { ...edits.value[session.value], ...changes }
}

const withEdits = (person) => person && { ...person, ...edits.value[person.username] }

export const useAuth = () => ({ user, login, logout, updateProfile, withEdits })
