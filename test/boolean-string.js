const { test } = require('node:test')
const assert = require('node:assert')
const nopt = require('../')

const types = { tag: [Boolean, String], verbose: Boolean }

test('[Boolean, String] does not consume the next long option', () => {
  const data = nopt(types, {}, ['--tag', '--verbose'], 0)
  assert.strictEqual(data.tag, true)
  assert.strictEqual(data.verbose, true)
})

test('[Boolean, String] does not consume the -- terminator', () => {
  const data = nopt(types, {}, ['--tag', '--', '--verbose'], 0)
  assert.strictEqual(data.verbose, undefined)
  assert.deepStrictEqual(data.argv.remain, ['--verbose'])
})
