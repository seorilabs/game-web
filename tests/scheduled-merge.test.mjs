import test from 'node:test'
import assert from 'node:assert/strict'
import { decide } from '../.github/scripts/scheduled-merge.mjs'

const repository = 'seorilabs/game-web'
const sha = '0c5e297ef959aca43fa6101dbc571570f6293ff6'
const pull = (head, more = {}) => ({
  merged_at: '2026-12-21T18:42:56Z',
  merge_commit_sha: sha,
  base: { ref: 'main', repo: { full_name: repository } },
  head: { ref: head, repo: { full_name: repository } },
  ...more,
})

test('a merged pull request from the daily mini-game branch deploys', () => {
  assert.equal(decide([pull('auto/mini-grove-slide')], { repository, sha }), true)
})

test('merges from any other branch keep the evidence-verified dispatch path', () => {
  assert.equal(decide([pull('feature/festive-cerf-ijzo5g')], { repository, sha }), false)
  assert.equal(decide([pull('deploy/scheduled-merge-exception')], { repository, sha }), false)
  assert.equal(decide([pull('auto/evidence-grove-slide')], { repository, sha }), false)
})

test('only the pull request whose merge produced this exact commit counts', () => {
  assert.equal(decide([pull('auto/mini-chirp-echo', { merge_commit_sha: 'add307c76c8f5538ee7872217e245562ece1d175' })], { repository, sha }), undefined)
  assert.equal(decide([pull('auto/mini-chirp-echo', { merged_at: null })], { repository, sha }), undefined)
  assert.equal(decide([], { repository, sha }), undefined)
})

test('a scheduled branch from a fork or into another base does not deploy', () => {
  assert.equal(decide([pull('auto/mini-x', { head: { ref: 'auto/mini-x', repo: { full_name: 'someone/game-web' } } })], { repository, sha }), false)
  assert.equal(decide([pull('auto/mini-x', { base: { ref: 'next', repo: { full_name: repository } } })], { repository, sha }), false)
})
