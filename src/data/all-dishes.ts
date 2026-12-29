// Every dish is a file of its own in dishes/, so the admin form opens one short page per dish.
import { arrange } from './arrange.js'

export default arrange(import.meta.glob('./dishes/*.json', { eager: true, import: 'default' }))
