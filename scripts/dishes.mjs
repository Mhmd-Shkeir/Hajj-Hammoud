// Reads every dish file, for the scripts that need the menu.
import { readdirSync, readFileSync } from 'node:fs'

const folder = 'src/data/dishes'

export const readDishes = () =>
  readdirSync(folder)
    .filter((name) => name.endsWith('.json'))
    .map((name) => ({ file: `${folder}/${name}`, dish: JSON.parse(readFileSync(`${folder}/${name}`, 'utf8')) }))
