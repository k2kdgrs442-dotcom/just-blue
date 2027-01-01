import '@tanstack/react-start/server-only'
import { getStore } from '@netlify/blobs'
import { getUser } from '@netlify/identity'
import { and, desc, eq, isNotNull } from 'drizzle-orm'
import { z } from 'zod'
import { getDb } from '../../../db/index.js'
import { materials } from '../../../db/schema.js'
import { extensionsByCategory, extension, isCategory, materialTypes, maxUploadBytes, mimeByExtension, type EditorItem } from './model'
import { samples } from './samples'

const collection = 'just-blue-materials'
const assetRoute = '/api/media/'
const idPattern = /^[a-z0-9][a-z0-9-]{0,79}$/
const filePattern = /^[a-f0-9-]{36}\.[a-z0-9]+$/
const privateHeaders = { 'Cache-Control': 'private, no-store' }

function reply(body: unknown, status = 200) {
  return Response.json(body, { status, headers: privateHeaders })
}

function publicMaterial(row: typeof materials.$inferSelect) {
  return row.published && row.publishedAt
    ? { ...row.published, id: row.id, publishedAt: row.publishedAt.toISOString() }
    : undefined
}

export async function publishedLibrary() {
  try {
    const rows = await getDb().select().from(materials).where(isNotNull(materials.publishedAt))
      .orderBy(desc(materials.publishedAt))
    const live = rows.flatMap((row) => publicMaterial(row) ?? [])
    const liveIds = new Set(live.map((item) => item.id))
    return [...live, ...samples.filter((item) => !liveIds.has(item.id))]
  } catch {
    console.error('JUST BLUE: published collection could not be loaded')
    return samples
  }
}

export async function publishedMaterial(id: string) {
  const sample = samples.find((item) => item.id === id)
  if (!idPattern.test(id)) return null
  try {
    const [row] = await getDb().select().from(materials).where(eq(materials.id, id)).limit(1)
    return (row && publicMaterial(row)) ?? sample ?? null
  } catch {
    console.error('JUST BLUE: material could not be loaded')
    return sample ?? null
  }
}

async function owner() {
  const user = await getUser()
  return user?.roles?.includes('admin') ?? false
}

function editorItem(row: typeof materials.$inferSelect): EditorItem | undefined {
  const fields = row.draft ?? row.published
  if (!fields) return undefined
  const sample = samples.find((entry) => entry.id === row.id)
  return {
    id: row.id, fields, hasDraft: !!row.draft, version: row.updatedAt.toISOString(),
    publishedAt: row.publishedAt?.toISOString() ?? sample?.publishedAt ?? '',
  }
}

export async function listEditorItems() {
  if (!await owner()) return reply({ error: 'Owner sign-in required.' }, 401)
  try {
    const records = await getDb().select().from(materials).orderBy(desc(materials.updatedAt))
    const items = records.flatMap((row) => editorItem(row) ?? [])
    const ids = new Set(items.map((item) => item.id))
    for (const sample of samples) {
      const { id, publishedAt, ...fields } = sample
      if (!ids.has(id)) items.push({ id, publishedAt, fields, hasDraft: false, version: '' })
    }
    return reply(items)
  } catch {
    return reply({ error: 'The library could not be loaded. Try again in a moment.' }, 503)
  }
}

const fieldsSchema = z.object({
  title: z.string().trim().min(1, 'Enter a title.').max(100),
  description: z.string().trim().max(2_000),
  category: z.custom<keyof typeof extensionsByCategory>(isCategory),
  subcategory: z.string().trim().max(40),
  type: z.string().trim().max(40),
  text: z.string().trim().max(20_000),
  tags: z.array(z.string().trim().min(1).max(30)).max(12),
  telegramUrl: z.string().trim().max(300),
  fileUrl: z.string().trim().max(1_000),
  coverUrl: z.string().trim().max(1_000),
  aspect: z.enum(['tall', 'square', 'wide', 'portrait']),
})

function externalUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password ? url : null
  } catch {
    return null
  }
}

function postLink(value: string) {
  const url = externalUrl(value)
  return url?.hostname === 't.me' && /^\/(?:s\/|c\/)?[a-z0-9_]+\/\d+(?:\/\d+)?\/?$/i.test(url.pathname)
}

function upload(form: FormData, key: string) {
  const value = form.get(key)
  return value instanceof File && value.size ? value : null
}

export async function saveEditorItem(request: Request) {
  if (request.headers.get('origin') !== new URL(request.url).origin) {
    return reply({ error: 'This request must come from the owner workspace.' }, 403)
  }
  if (!await owner()) return reply({ error: 'Owner sign-in required.' }, 401)
  if (Number(request.headers.get('content-length')) > maxUploadBytes + 65_536) {
    return reply({ error: 'Use files up to 4 MB total or enter a media URL.' }, 413)
  }

  let form: FormData
  let input: unknown
  try {
    form = await request.formData()
    input = JSON.parse(String(form.get('fields')))
  } catch {
    return reply({ error: 'This material could not be read.' }, 400)
  }
  const parsed = fieldsSchema.safeParse(input)
  if (!parsed.success) return reply({ error: parsed.error.issues[0]?.message ?? 'Check your material details.' }, 400)
  const fields = parsed.data
  const id = String(form.get('id') || '')
  const version = String(form.get('version') || '')
  const publish = form.get('intent') === 'publish'
  if (!idPattern.test(id) || !['draft', 'publish'].includes(String(form.get('intent')))) {
    return reply({ error: 'Choose a valid material and action.' }, 400)
  }

  const allowedTypes = materialTypes(fields.category, fields.subcategory)
  if ((fields.subcategory && !allowedTypes.length) || (fields.type && !allowedTypes.includes(fields.type))) {
    return reply({ error: 'Choose a matching subcategory and type.' }, 400)
  }
  if (fields.telegramUrl && !postLink(fields.telegramUrl)) {
    return reply({ error: 'Enter a Telegram post URL beginning with https://t.me/.' }, 400)
  }

  const file = upload(form, 'file')
  const cover = upload(form, 'cover')
  if ((file?.size ?? 0) + (cover?.size ?? 0) > maxUploadBytes) {
    return reply({ error: 'Use files up to 4 MB total or enter a media URL.' }, 413)
  }
  if (file && !extensionsByCategory[fields.category].includes(extension(file.name))) {
    return reply({ error: 'Choose a file format supported by this category.' }, 400)
  }
  if (cover && !extensionsByCategory.photos.includes(extension(cover.name))) {
    return reply({ error: 'Choose a JPG, PNG, WebP, or AVIF cover.' }, 400)
  }

  const createdAssets: string[] = []
  try {
    const db = getDb()
    const [existing] = await db.select().from(materials).where(eq(materials.id, id)).limit(1)
    if ((existing?.updatedAt.toISOString() ?? '') !== version) {
      return reply({ error: 'This material changed in another session. Reopen it before saving.' }, 409)
    }
    const sample = samples.find((item) => item.id === id)
    const previous = existing?.draft ?? existing?.published ?? sample
    for (const field of ['fileUrl', 'coverUrl'] as const) {
      if (fields[field] && fields[field] !== previous?.[field] && !externalUrl(fields[field])) {
        return reply({ error: 'Use a direct HTTPS URL or upload the media file.' }, 400)
      }
    }
    if (publish && (!fields.description || !fields.subcategory || !fields.type || (!file && !fields.fileUrl && !(fields.category === 'texts' && fields.text)))) {
      return reply({ error: 'Add a description, subcategory, type, and material before publishing.' }, 400)
    }
    const publicationDate = existing?.publishedAt ?? (sample ? new Date(sample.publishedAt) : new Date())
    const store = file || cover ? getStore({ name: collection, consistency: 'strong' }) : null
    for (const [asset, field] of [[file, 'fileUrl'], [cover, 'coverUrl']] as const) {
      if (!asset || !store) continue
      const key = id + '/' + crypto.randomUUID() + '.' + extension(asset.name)
      await store.set(key, await asset.arrayBuffer())
      createdAssets.push(key)
      fields[field] = assetRoute + key
    }
    const now = new Date(Math.max(Date.now(), (existing?.updatedAt.getTime() ?? 0) + 1))
    const change = publish
      ? { published: fields, publishedAt: publicationDate, draft: null, updatedAt: now }
      : { draft: fields, updatedAt: now }
    const [saved] = existing
      ? await db.update(materials).set(change).where(and(eq(materials.id, id), eq(materials.updatedAt, existing.updatedAt))).returning()
      : await db.insert(materials).values({ id, ...change }).onConflictDoNothing().returning()
    if (!saved) {
      await Promise.allSettled(createdAssets.map((key) => store?.delete(key)))
      return reply({ error: 'This material changed in another session. Reopen it before saving.' }, 409)
    }
    return reply(editorItem(saved))
  } catch {
    // Keep assets if a write may already have committed. The media route checks the saved references.
    return reply({ error: 'The material could not be saved. Try again in a moment.' }, 503)
  }
}

export async function serveMedia(request: Request, id: string, filename: string) {
  const missing = () => new Response('File not found', { status: 404, headers: privateHeaders })
  if (!idPattern.test(id) || !filePattern.test(filename)) return missing()
  const contentType = mimeByExtension[extension(filename)]
  if (!contentType) return missing()
  const asset = assetRoute + id + '/' + filename
  try {
    const [row] = await getDb().select().from(materials).where(eq(materials.id, id)).limit(1)
    const includes = (fields: typeof row.draft | undefined) => fields?.fileUrl === asset || fields?.coverUrl === asset
    const live = includes(row?.published)
    if (!live && (!includes(row?.draft) || !await owner())) return missing()

    const file = await getStore({ name: collection, consistency: 'strong' }).get(id + '/' + filename, { type: 'blob' })
    if (!file) return missing()

    const headers = new Headers({
      'Content-Type': contentType === 'text/plain' ? 'text/plain; charset=utf-8' : contentType,
      'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, no-store',
      'Accept-Ranges': 'bytes',
    })
    if (new URL(request.url).searchParams.has('download')) {
      headers.set('Content-Disposition', 'attachment; filename="' + id + '.' + extension(filename) + '"')
    }
    const range = request.headers.get('range')?.match(/^bytes=(\d*)-(\d*)$/)
    if (range && (range[1] || range[2])) {
      const start = range[1] ? Number(range[1]) : Math.max(0, file.size - Number(range[2]))
      const end = range[1] && range[2] ? Math.min(Number(range[2]), file.size - 1) : file.size - 1
      if (start > end || start >= file.size) {
        headers.set('Content-Range', 'bytes */' + file.size)
        return new Response(null, { status: 416, headers })
      }
      headers.set('Content-Range', 'bytes ' + start + '-' + end + '/' + file.size)
      headers.set('Content-Length', String(end - start + 1))
      return new Response(request.method === 'HEAD' ? null : file.slice(start, end + 1), { status: 206, headers })
    }
    headers.set('Content-Length', String(file.size))
    return new Response(request.method === 'HEAD' ? null : file, { headers })
  } catch {
    return new Response('File temporarily unavailable', { status: 503, headers: privateHeaders })
  }
}
