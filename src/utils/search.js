export const parseTerms = (query) =>
  [...new Set(String(query ?? '').toLowerCase().split(/\s+/).filter(Boolean))]

const matches = (post, term) =>
  term.startsWith('artist:')
    ? post.artist.toLowerCase() === term.slice(7)
    : post.tags.includes(term) || post.title.toLowerCase().includes(term)

export const searchPosts = (posts, terms) =>
  posts.filter((post) =>
    terms.every((term) =>
      term.length > 1 && term.startsWith('-')
        ? !matches(post, term.slice(1))
        : matches(post, term),
    ),
  )
