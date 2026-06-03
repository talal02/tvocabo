import { Router } from 'express'
import multer from 'multer'
import path from 'path'
import fs from 'fs'
import { parseCsvFile } from '../services/csvParser'
import { getDb } from '../db/database'

const router = Router()

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    const dir = path.resolve(process.cwd(), 'uploads')
    fs.mkdirSync(dir, { recursive: true })
    cb(null, dir)
  },
  filename: (_req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true)
    } else {
      cb(new Error('Only CSV files are allowed'))
    }
  },
})

router.post('/', upload.single('file'), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'No file uploaded' })
    return
  }

  try {
    const { items, errors } = parseCsvFile(req.file.path)

    if (items.length === 0) {
      res.status(422).json({ error: 'No valid rows found', parseErrors: errors })
      return
    }

    const db = getDb()

    const autoReverseSetting = db
      .prepare(`SELECT value FROM settings WHERE key = 'auto_reverse_on_import'`)
      .get() as { value: string } | undefined
    const autoReverse = autoReverseSetting?.value === 'true'

    const insert = db.prepare(
      `INSERT INTO items (type, front, back, example_front, example_back, tags, is_reverse)
       VALUES (@type, @front, @back, @example_front, @example_back, @tags, @is_reverse)`
    )

    let reversesCreated = 0
    const insertMany = db.transaction((rows: typeof items) => {
      for (const row of rows) {
        const tags = row.tags ? JSON.stringify(row.tags.split(',').map((t) => t.trim())) : '[]'
        insert.run({
          type: row.type,
          front: row.front,
          back: row.back,
          example_front: row.example_front ?? null,
          example_back: row.example_back ?? null,
          tags,
          is_reverse: 0,
        })
        if (autoReverse) {
          insert.run({
            type: row.type,
            front: row.back,
            back: row.front,
            example_front: row.example_back ?? null,
            example_back: row.example_front ?? null,
            tags,
            is_reverse: 1,
          })
          reversesCreated++
        }
      }
    })

    insertMany(items)

    // cleanup temp file
    fs.unlinkSync(req.file.path)

    res.json({ inserted: items.length, reversesCreated, errors })
  } catch (err) {
    res.status(500).json({ error: (err as Error).message })
  }
})

export default router
