import { createFileRoute } from '@tanstack/react-router'
import { serveMedia } from '@/features/library/storage.server'

export const Route = createFileRoute('/api/media/$id/$filename')({
  server: { handlers: {
    GET: ({ request, params }) => serveMedia(request, params.id, params.filename),
    HEAD: ({ request, params }) => serveMedia(request, params.id, params.filename),
  } },
})
