/**
 * list_labels: every label the token's user can use (their own and their circle's), also those on no chore. Their
 * `id` is what `label_ids` of the write tools take.
 *
 * Donetick: GET /api/v1/labels (main API; it answers a bare array, not `{ res }`).
 */
import type { McpServer } from '@modelcontextprotocol/server'

import type { DonetickClient } from '../types.js'
import { runTool } from '../utils/run-tool.js'
import { LabelListSchema } from '../validations.js'

export const registerListLabels = (server: McpServer, client: DonetickClient) => {
  const handleListLabels = () =>
    runTool('list_labels', {}, async () => {
      const parsed = LabelListSchema.safeParse(await client.call('GET', '/api/v1/labels'))
      if (!parsed.success) throw new Error('unexpected answer: the label list has an unknown shape')
      return parsed.data
        .map(({ id, name, color }) => ({ id, name, color: color || null }))
        .toSorted((a, b) => a.name.localeCompare(b.name))
    })

  server.registerTool(
    'list_labels',
    {
      title: 'List labels',
      description:
        'Lists all Donetick labels, also those no chore uses yet, sorted by name. Use their id in `label_ids`.',
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    handleListLabels,
  )
}
