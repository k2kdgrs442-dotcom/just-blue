import { createServerFn } from '@tanstack/react-start'
import { publishedLibrary, publishedMaterial } from './storage.server'

export const loadLibrary = createServerFn({ method: 'GET' })
  .handler(() => publishedLibrary())

export const loadMaterial = createServerFn({ method: 'GET' })
  .validator((id: string) => typeof id === 'string' ? id : '')
  .handler(({ data }) => publishedMaterial(data))
