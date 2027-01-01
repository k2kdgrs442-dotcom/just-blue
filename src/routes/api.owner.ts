import { createFileRoute } from '@tanstack/react-router'
import { listEditorItems, saveEditorItem } from '@/features/library/storage.server'

export const Route = createFileRoute('/api/owner')({
  server: { handlers: {
    GET: () => listEditorItems(),
    POST: ({ request }) => saveEditorItem(request),
  } },
})
