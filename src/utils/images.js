const files = import.meta.glob(
  ['../assets/images/placeholder.*', '../assets/images/*/*.{svg,png,jpg,jpeg,webp,gif}'],
  {
    eager: true,
    import: 'default',
    query: '?url',
  },
)

const images = {}
const paths = Object.keys(files).sort((a, b) => b.endsWith('.svg') - a.endsWith('.svg'))
for (const path of paths) {
  images[path.replace('../assets/images/', '').replace(/\.\w+$/, '')] = files[path]
}

export const getImage = (name) =>
  /^(blob|data):/.test(name) ? name : (images[name] ?? images.placeholder)
