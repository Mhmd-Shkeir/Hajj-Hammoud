// Puts the built site online on GitHub Pages: it pushes the contents of dist/ to the gh-pages branch.
// Usage:  npm run deploy
import { execFileSync } from 'node:child_process'
import { existsSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'

if (!existsSync('dist/index.html')) throw new Error('Build first: npm run build')
// Tells GitHub Pages to serve the files as they are.
writeFileSync('dist/.nojekyll', '')

// A separate index, so publishing never touches what is staged on the main branch.
const index = path.resolve('.git/deploy-index')
rmSync(index, { force: true })
const git = (...args) =>
  execFileSync('git', args, { env: { ...process.env, GIT_INDEX_FILE: index }, encoding: 'utf8' }).trim()

git('--work-tree=dist', 'add', '--all', '--force')
const tree = git('write-tree')
const commit = git('commit-tree', tree, '-m', 'Publish the site')
git('push', '--force', 'origin', `${commit}:refs/heads/gh-pages`)
rmSync(index, { force: true })
console.log('Pushed to gh-pages. GitHub takes a minute or two to update the page.')
