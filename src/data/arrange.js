/** Dishes added in the admin form are named by date, after the ones that were there first. */
const added = (name) => (/\d{8}-\d{6}/.test(name) ? 1 : 0)
const byAge = (a, b) => added(a) - added(b) || a.localeCompare(b)

/**
 * Puts the dish files in menu order. A dish without an order number, such as a new one, comes last.
 * A dish saved as a copy of another, id included, gets an id of its own, because orders go by id.
 * @param {Record<string, any>} files dishes by file name
 * @returns {any[]}
 */
export function arrange(files) {
  const names = Object.keys(files).sort(byAge)
  const owner = new Map()
  for (const name of names) if (!owner.has(files[name].id)) owner.set(files[name].id, name)
  const place = (name) => files[name].order ?? Infinity
  return names
    .sort((a, b) => (place(a) === place(b) ? byAge(a, b) : place(a) - place(b)))
    .map((name) => ({ ...files[name], id: files[name].id && owner.get(files[name].id) === name ? files[name].id : name }))
}
