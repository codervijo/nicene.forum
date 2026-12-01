# Bugs — nicene.forum

Tracked bugs for this site. Workflow + open + fixed.

## Workflow

When the operator reports a bug (brief chat report: "found a bug — page X shows Y but should show Z"), Claude writes a structured entry in `## Open bugs` with these fields:

- **Date** — `YYYY-MM-DD` when reported
- **Title** — one-line summary
- **Repro** — exact URL, steps or commands that trigger it
- **Expected** — what should happen
- **Actual** — what happens instead
- **Where** — file path / component if known
- **Severity** — `blocker` | `major` | `minor` | `cosmetic`
- **Notes** — root cause hypothesis, related context, fix sketch

### Bug-pickup order between phases

After a phase ships, before starting the next one, review `## Open bugs`:

1. Blockers first.
2. Bugs whose fix overlaps with the just-shipped or next phase.
3. Everything else, oldest first.

### Moving to fixed

When a bug is fixed, move its entry to `## Fixed bugs` and append:

```
**Fixed in** — <commit SHA> (<phase or one-line description>)
```

Same commit moves the entry and fixes the bug. Don't delete fixed entries.

## Open bugs

(Add entries here.)

## Fixed bugs

(Move entries here when fixed.)
