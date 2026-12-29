// Every dish is a file of its own in dishes/, so the admin form opens one short page per dish.
// A dish without an order number, such as a new one, comes last; those are in the order they were added.
type Saved = { order?: number | null }

const files = import.meta.glob<Saved>('./dishes/*.json', { eager: true, import: 'default' })
const place = (dish: Saved) => dish.order || Infinity

export default Object.keys(files)
  .sort((a, b) => place(files[a]) - place(files[b]) || a.localeCompare(b))
  .map((name) => files[name])
