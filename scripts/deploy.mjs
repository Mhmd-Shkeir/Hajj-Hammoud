// Puts the built site online at https://hajj-hamoud.github.io (remote "site").
// Saving to main already does this on GitHub; running it by hand is only for when that fails.
// The older address, mhmd-shkeir.github.io/Hajj-Hammoud, only forwards here (scripts/old-link.html).
// Add the remote once after cloning:
//   git remote add site https://github.com/hajj-hamoud/hajj-hamoud.github.io.git
// Usage:  npm run deploy
import { execFileSync } from 'node:child_process'
import { existsSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'

if (!existsSync('dist/index.html')) throw new Error('Build first: npm run build')
// Tells GitHub Pages to serve the files as they are.
writeFileSync('dist/.nojekyll', '')

// The restaurant's saves in the admin form are commits on GitHub. Publishing without them would
// put the old menu, with its old prices, back online.
if (!process.env.CI) {
  execFileSync('git', ['fetch', '--quiet', 'origin', 'main'])
  const missing = execFileSync('git', ['rev-list', '--count', 'HEAD..origin/main'], { encoding: 'utf8' }).trim()
  if (missing !== '0') {
    console.error(
      `Not published: GitHub has ${missing} change(s) this computer does not, probably saves from the admin form.\n` +
        'Run "git pull --rebase", then "npm run deploy" again.',
    )
    process.exit(1)
  }
}

// A separate index, so publishing never touches what is staged on the main branch.
const index = path.resolve('.git/deploy-index')
rmSync(index, { force: true })
const git = (...args) =>
  execFileSync('git', args, { env: { ...process.env, GIT_INDEX_FILE: index }, encoding: 'utf8' }).trim()

git('--work-tree=dist', 'add', '--all', '--force')

// Keep the files of earlier publishes. Browsers reuse the old page for about ten minutes, and it
// would come up blank if the script and styles it names were gone.
git('fetch', '--quiet', 'site', 'main')
const current = new Set(git('ls-files').split('\n'))
for (const earlier of ['site/main', ...process.argv.slice(2)]) {
  for (const line of git('ls-tree', '-r', earlier, 'assets').split('\n').filter(Boolean)) {
    const [info, name] = line.split('\t')
    if (current.has(name)) continue
    const [mode, , sha] = info.split(' ')
    git('update-index', '--add', '--cacheinfo', `${mode},${sha},${name}`)
    current.add(name)
  }
}
const tree = git('write-tree')
const commit = git('commit-tree', tree, '-m', 'Publish the site')
git('push', '--force', 'site', `${commit}:refs/heads/main`)
rmSync(index, { force: true })
console.log('Published. GitHub takes a minute or two to update the page.')
