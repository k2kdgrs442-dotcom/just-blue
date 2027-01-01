export const categories = [
  { id: 'photos', label: 'Photos', description: 'Still moments in shades of blue.', groups: { Nature: ['Landscape', 'Botanical'], Abstract: ['Texture', 'Light'], Travel: ['Seascape', 'Cityscape'] } },
  { id: 'videos', label: 'Videos', description: 'Blue in motion.', groups: { Nature: ['Short film', 'Timelapse'], Ambient: ['Slow motion', 'Loop'], Urban: ['Short film', 'Timelapse'] } },
  { id: 'gifs', label: 'GIFs', description: 'Little moments on repeat.', groups: { Abstract: ['Loop', 'Animation'], Nature: ['Loop', 'Cinemagraph'] } },
  { id: 'texts', label: 'Texts', description: 'Words with a blue tint.', groups: { Poetry: ['Poem', 'Haiku'], Prose: ['Reflection', 'Microfiction'] } },
  { id: 'music', label: 'Music', description: 'Sounds for the quieter hours.', groups: { Ambient: ['Soundscape', 'Drone'], Instrumental: ['Piano', 'Electronic'] } },
] as const

export type CategoryId = (typeof categories)[number]['id']

export function isCategory(value: unknown): value is CategoryId {
  return categories.some((category) => category.id === value)
}

export function categoryInfo(id: CategoryId) {
  return categories.find((category) => category.id === id)!
}

export function subcategories(id: CategoryId) {
  return Object.keys(categoryInfo(id).groups)
}

export function materialTypes(id: CategoryId, subcategory: string) {
  const groups: Readonly<Record<string, readonly string[]>> = categoryInfo(id).groups
  return groups[subcategory] ?? []
}

export const mimeByExtension: Readonly<Record<string, string>> = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', avif: 'image/avif',
  gif: 'image/gif', mp4: 'video/mp4', webm: 'video/webm', txt: 'text/plain',
  mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav', ogg: 'audio/ogg',
}

export const extensionsByCategory: Readonly<Record<CategoryId, readonly string[]>> = {
  photos: ['jpg', 'jpeg', 'png', 'webp', 'avif'],
  videos: ['mp4', 'webm'],
  gifs: ['gif'],
  texts: ['txt'],
  music: ['mp3', 'm4a', 'wav', 'ogg'],
}

export const maxUploadBytes = 4 * 1024 * 1024

export function textDownload(text: string, id: string) {
  const blob = new Blob([text + '\n'], { type: 'text/plain;charset=UTF-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = id + '.txt'
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(url), 1_000)
}

export function extension(path: string) {
  return path.split(/[?#]/, 1)[0].split('.').pop()?.toLowerCase() ?? ''
}

export interface MaterialFields {
  title: string
  description: string
  category: CategoryId
  subcategory: string
  type: string
  tags: string[]
  fileUrl: string
  coverUrl: string
  text: string
  telegramUrl: string
  aspect: 'tall' | 'square' | 'wide' | 'portrait'
}

export interface Material extends MaterialFields {
  id: string
  publishedAt: string
}

export interface EditorItem {
  id: string
  fields: MaterialFields
  publishedAt: string
  hasDraft: boolean
  version: string
}

export function emptyFields(): MaterialFields {
  return {
    title: '', description: '', category: 'photos', subcategory: '', type: '',
    tags: [], fileUrl: '', coverUrl: '', text: '', telegramUrl: '', aspect: 'square',
  }
}

export function imageSrc(url: string, width: number) {
  if (!url.startsWith('/img/') || url.endsWith('.gif')) return url
  return '/.netlify/images?url=' + encodeURIComponent(url) + '&w=' + width + '&fm=webp'
}
