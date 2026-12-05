import { GROUPS, type Group } from '../lib/categories'

interface Props {
  counts: Record<Group, number>
  hidden: Set<Group>
  onToggle: (group: Group) => void
}

export function CategoryChips({ counts, hidden, onToggle }: Props) {
  return (
    <nav className="chips" aria-label="Catégories">
      {GROUPS.map((group) => {
        const on = !hidden.has(group.id)
        return (
          <button
            key={group.id}
            type="button"
            className={`chip g-${group.id} ${on ? '' : 'is-off'}`}
            aria-pressed={on}
            onClick={() => onToggle(group.id)}
          >
            <span className="chip__emoji">{group.emoji}</span>
            {group.label}
            <span className="chip__count">{counts[group.id]}</span>
          </button>
        )
      })}
    </nav>
  )
}
