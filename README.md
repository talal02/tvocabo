# TVocabo — Vocabulary Trainer

A locally-run vocabulary training application using SM-2 spaced repetition. Import vocabulary via CSV and study with an adaptive flashcard system that schedules reviews based on your performance.

## Prerequisites

- Node.js 18+
- npm 8+
- sqlite3 (optional, for manual database inspection)

## Setup

```bash
npm install
npm run dev
```

The app opens at **http://localhost:5173**. The SQLite database (`vocab.db`) is created automatically on first run.

## CSV Format

All three types can be mixed in one file or split into separate files.

### Words

```csv
type,front,back,tags
word,abandon,verlassen,"verbs,b1"
word,ephemeral,flüchtig,"adjectives,advanced"
```

### Sentences

```csv
type,front,back,tags
sentence,"The meeting was postponed","Das Meeting wurde verschoben","business,b2"
```

### Grammar

```csv
type,front,back,example_front,example_back,tags
grammar,"Konjunktiv II usage","Used for hypothetical statements","If I were you...","Wenn ich du wäre...","grammar,b2"
```

The `tags` column is comma-separated. `example_front` and `example_back` are optional for all types.

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Space` | Flip flashcard |
| `0` | Blackout (complete blank) |
| `1` | Wrong |
| `2` | Familiar (wrong but close) |
| `3` | Hard (correct with effort) |
| `4` | Good (correct) |
| `5` | Perfect (instant recall) |

Ratings 0-5 only work after the card is flipped.


## How to Reset the Database

To start fresh, delete the database file:

```bash
rm vocab.db
```

The schema is recreated automatically on next startup.
