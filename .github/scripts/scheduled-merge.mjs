// Tells the Pages workflow whether a push to main is the merge of a pull request
// opened by the daily mini-game scheduled task. Only those merges deploy without
// development evidence: seorilabs/.github contracts/development-workflow.yaml,
// scheduledWebDeployException.
import { appendFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

export const TASK_BRANCH_PREFIX = 'auto/mini-'

// undefined: no merged pull request produced this commit (yet).
export function decide(pulls, { repository, sha }) {
  const merge = pulls.find(pr => pr.merged_at && pr.merge_commit_sha === sha)
  if (!merge) return undefined
  return merge.base?.ref === 'main'
    && merge.base?.repo?.full_name === repository
    && merge.head?.repo?.full_name === repository
    && typeof merge.head?.ref === 'string'
    && merge.head.ref.startsWith(TASK_BRANCH_PREFIX)
}

async function main(env) {
  const { GITHUB_REPOSITORY: repository, GITHUB_SHA: sha, GH_TOKEN: token, GITHUB_OUTPUT: output } = env
  if (!repository || !sha || !token || !output) throw new Error('GitHub Actions environment is incomplete')
  const url = `${env.GITHUB_API_URL ?? 'https://api.github.com'}/repos/${repository}/commits/${sha}/pulls`
  let scheduled
  // The merge-to-pull-request link can lag the push by a few seconds.
  for (let attempt = 0; attempt < 4 && scheduled === undefined; attempt++) {
    if (attempt) await new Promise(resolve => setTimeout(resolve, 5000))
    const response = await fetch(url, { headers: { accept: 'application/vnd.github+json', authorization: `Bearer ${token}`, 'x-github-api-version': '2022-11-28' } })
    if (!response.ok) throw new Error(`pull request lookup failed: HTTP ${response.status}`)
    scheduled = decide(await response.json(), { repository, sha })
  }
  appendFileSync(output, `scheduled=${scheduled === true}\n`)
  console.log(scheduled === true
    ? 'Merge of a daily mini-game pull request: deploy without development evidence.'
    : 'Not a daily mini-game merge: deploy only through the evidence-verified dispatch.')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main(process.env)
