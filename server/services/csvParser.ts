import { parse } from 'csv-parse/sync'
import fs from 'fs'
import { z } from 'zod'

const ItemRowSchema = z.object({
  type: z.enum(['word', 'sentence', 'grammar']),
  front: z.string().min(1),
  back: z.string().min(1),
  example_front: z.string().optional(),
  example_back: z.string().optional(),
  tags: z.string().optional(),
})

export type ParsedItem = z.infer<typeof ItemRowSchema>

export interface ParseResult {
  items: ParsedItem[]
  errors: { row: number; message: string }[]
}

export function parseCsvFile(filePath: string): ParseResult {
  const content = fs.readFileSync(filePath, 'utf-8')

  const records: Record<string, string>[] = parse(content, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  })

  const items: ParsedItem[] = []
  const errors: { row: number; message: string }[] = []

  for (let i = 0; i < records.length; i++) {
    const result = ItemRowSchema.safeParse(records[i])
    if (result.success) {
      items.push(result.data)
    } else {
      errors.push({
        row: i + 2, // +2 for header + 1-indexed
        message: result.error.issues.map((e) => e.message).join('; '),
      })
    }
  }

  return { items, errors }
}
