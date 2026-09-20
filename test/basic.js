const nopt = require('../')
const { test } = require('node:test')
const assert = require('node:assert')
const isWin = process.platform === 'win32'
const { URL } = require('url')

test('empty array is fine if type includes Array', () => {
  const types = {
    arr: [Array, String],
  }
  const data = {
    arr: [],
  }
  nopt.clean(data, types)
  assert.deepStrictEqual(data.arr, [])
})

test('passing a string results in a string', () => {
  const parsed = nopt({ key: String }, {}, ['--key', 'myvalue'], 0)
  assert.deepStrictEqual(parsed.key, 'myvalue')
})

// https://github.com/npm/nopt/issues/31
test('Empty String results in empty string, not true', () => {
  const parsed = nopt({ empty: String }, {}, ['--empty'], 0)
  assert.deepStrictEqual(parsed.empty, '')
})

// https://github.com/npm/nopt/issues/65
test('Empty String should not swallow next flag', () => {
  const parsed = nopt({ empty: String, foo: String }, {}, ['--empty', '--foo'], 0)
  assert.deepStrictEqual(parsed.empty, '')
  assert.deepStrictEqual(parsed.foo, '')
})

// https://github.com/npm/nopt/issues/66
test('Empty String should not be true when type is single item Array', () => {
  const parsed = nopt({ foo: [String] }, {}, ['--foo'], 0)
  assert.deepStrictEqual(parsed.foo, '')
})

// https://github.com/npm/nopt/issues/79
test('--no- sets a String option to null, not the string false', () => {
  const parsed = nopt({ myParam: String }, {}, ['--no-myParam'], 0)
  assert.strictEqual(parsed.myParam, null)
})

// https://github.com/npm/nopt/issues/79
test('--no- String is distinct from passing the string false', () => {
  const noFlag = nopt({ myParam: String }, {}, ['--no-myParam'], 0)
  const falseArg = nopt({ myParam: String }, {}, ['--myParam', 'false'], 0)
  assert.strictEqual(noFlag.myParam, null)
  assert.strictEqual(falseArg.myParam, 'false')
})

// https://github.com/npm/nopt/issues/79
test('--no- with [String, null] stays null through clean/validate', () => {
  const parsed = nopt({ myParam: [String, null] }, {}, ['--no-myParam'], 0)
  assert.strictEqual(parsed.myParam, null)
})

// https://github.com/npm/nopt/issues/79
test('clean() does not stringify --no- false/null for String typeDefs', () => {
  const fromFalse = { myParam: false }
  nopt.clean(fromFalse, { myParam: String })
  assert.strictEqual(fromFalse.myParam, null)

  const fromNull = { myParam: null }
  nopt.clean(fromNull, { myParam: String })
  assert.strictEqual(fromNull.myParam, null)
})

test('~ path is resolved to ' + (isWin ? '%USERPROFILE%' : '$HOME'), () => {
  const path = require('path')
  const the = isWin
    ? {
      key: 'USERPROFILE',
      dir: 'C:\\temp',
      val: '~\\val',
    } : {
      key: 'HOME',
      dir: '/tmp',
      val: '~/val',
    }

  if (!process.env[the.key]) {
    process.env[the.key] = the.dir
  }
  const parsed = nopt({ key: path }, {}, ['--key=' + the.val], 0)
  assert.deepStrictEqual(parsed.key, path.resolve(process.env[the.key], 'val'))
})

// https://github.com/npm/nopt/issues/24
test('Unknown options are not parsed as numbers', () => {
  const parsed = nopt({ 'parse-me': Number }, null, ['--leave-as-is=1.20', '--parse-me=1.20'], 0)
  assert.strictEqual(parsed['leave-as-is'], '1.20')
  assert.strictEqual(parsed['parse-me'], 1.2)
})

// https://github.com/npm/nopt/issues/48
test('Check types based on name of type', () => {
  const parsed = nopt({ 'parse-me': { name: 'Number' } }, null, ['--parse-me=1.20'], 0)
  assert.strictEqual(parsed['parse-me'], 1.2)
})

test('Missing types are not parsed', () => {
  const parsed = nopt({ 'parse-me': {} }, null, ['--parse-me=1.20'], 0)
  // should only contain argv
  assert.strictEqual(Object.keys(parsed).length, 1)
})

test('Types passed without a name are not parsed', () => {
  const parsed = nopt({ 'parse-me': {} }, {}, ['--parse-me=1.20'], 0)
  // should only contain argv
  assert.strictEqual(Object.keys(parsed).length, 1)
})

test('no types does not throw', () => {
  const parsed = nopt(null, null, ['--leave-as-is=1.20'], 0)
  assert.strictEqual(parsed['leave-as-is'], '1.20')
})

test('clean: no types does not throw', () => {
  const data = { 'leave-unknown': 'still here' }
  nopt.clean(data)
  assert.deepStrictEqual(data, { 'leave-unknown': 'still here' })
})

test('other tests', () => {
  const Stream = require('stream')
  const path = require('path')
  const shorthands = {
    s: ['--loglevel', 'silent'],
    d: ['--loglevel', 'info'],
    dd: ['--loglevel', 'verbose'],
    ddd: ['--loglevel', 'silly'],
    noreg: ['--no-registry'],
    reg: ['--registry'],
    'no-reg': ['--no-registry'],
    silent: ['--loglevel', 'silent'],
    verbose: ['--loglevel', 'verbose'],
    h: ['--usage'],
    H: ['--usage'],
    '?': ['--usage'],
    help: ['--usage'],
    v: ['--version'],
    f: ['--force'],
    desc: ['--description'],
    'no-desc': ['--no-description'],
    local: ['--no-global'],
    l: ['--long'],
    p: ['--parseable'],
    porcelain: ['--parseable'],
    g: ['--global'],
  }

  const types = {
    aoa: Array,
    nullstream: [null, Stream],
    date: Date,
    str: String,
    browser: String,
    cache: path,
    color: ['always', Boolean],
    depth: Number,
    description: Boolean,
    dev: Boolean,
    editor: path,
    force: Boolean,
    global: Boolean,
    globalconfig: path,
    group: [String, Number],
    gzipbin: String,
    logfd: [Number, Stream],
    loglevel: ['silent', 'win', 'error', 'warn', 'info', 'verbose', 'silly'],
    long: Boolean,
    'node-version': [false, String],
    npaturl: URL,
    npat: Boolean,
    'onload-script': [false, String],
    outfd: [Number, Stream],
    parseable: Boolean,
    pre: Boolean,
    prefix: path,
    proxy: URL,
    'rebuild-bundle': Boolean,
    registry: URL,
    searchopts: String,
    searchexclude: [null, String],
    shell: path,
    t: [Array, String],
    tag: String,
    tar: String,
    tmp: path,
    'unsafe-perm': Boolean,
    usage: Boolean,
    user: String,
    username: String,
    userconfig: path,
    version: Boolean,
    viewer: path,
    _exit: Boolean,
    path: path,
  }

  const paramsToTest = [
    ['-v', { version: true }, []],
    ['---v', { version: true }, []],
    ['ls -s --no-reg connect -d',
      { loglevel: 'info', registry: null }, ['ls', 'connect']],
    ['ls ---s foo', { loglevel: 'silent' }, ['ls', 'foo']],
    ['ls --registry blargle', {}, ['ls']],
    ['--no-registry', { registry: null }, []],
    ['--no-color true', { color: false }, []],
    ['--no-color false', { color: true }, []],
    ['--no-color', { color: false }, []],
    ['--color false', { color: false }, []],
    ['--color --logfd 7', { logfd: 7, color: true }, []],
    ['--color=true', { color: true }, []],
    ['--logfd=10', { logfd: 10 }, []],
    ['--tmp=/tmp -tar=gtar', { tmp: isWin ? 'C:\\tmp' : '/tmp', tar: 'gtar' }, []],
    ['--tmp=tmp -tar=gtar',
      { tmp: path.resolve(process.cwd(), 'tmp'), tar: 'gtar' }, []],
    ['--logfd x', {}, []],
    ['a -true -- -no-false', { true: true }, ['a', '-no-false']],
    ['a -no-false', { false: false }, ['a']],
    ['a -no-no-true', { true: true }, ['a']],
    ['a -no-no-no-false', { false: false }, ['a']],
    ['---NO-no-No-no-no-no-nO-no-no' +
      '-No-no-no-no-no-no-no-no-no' +
      '-no-no-no-no-NO-NO-no-no-no-no-no-no' +
      '-no-body-can-do-the-boogaloo-like-I-do',
    { 'body-can-do-the-boogaloo-like-I-do': false }, []],
    ['we are -no-strangers-to-love ' +
      '--you-know=the-rules --and=so-do-i ' +
      '---im-thinking-of=a-full-commitment ' +
      '--no-you-would-get-this-from-any-other-guy ' +
      '--no-gonna-give-you-up ' +
      '-no-gonna-let-you-down=true ' +
      '--no-no-gonna-run-around false ' +
      '--desert-you=false ' +
      '--make-you-cry false ' +
      '--no-tell-a-lie ' +
      '--no-no-and-hurt-you false',
    { 'strangers-to-love': false,
      'you-know': 'the-rules',
      and: 'so-do-i',
      'you-would-get-this-from-any-other-guy': false,
      'gonna-give-you-up': false,
      'gonna-let-you-down': false,
      'gonna-run-around': false,
      'desert-you': false,
      'make-you-cry': false,
      'tell-a-lie': false,
      'and-hurt-you': false,
    }, ['we', 'are']],
    ['-t one -t two -t three',
      { t: ['one', 'two', 'three'] },
      []],
    ['-t one -t null -t three four five null',
      { t: ['one', 'null', 'three'] },
      ['four', 'five', 'null']],
    ['-t foo',
      { t: ['foo'] },
      []],
    ['--no-t',
      { t: [null] },
      []],
    ['-no-no-t',
      { t: ['true'] },
      []],
    ['-aoa one -aoa null -aoa 100',
      { aoa: ['one', null, '100'] },
      []],
    ['-str 100',
      { str: '100' },
      []],
    ['--color always',
      { color: 'always' },
      []],
    ['--no-nullstream',
      { nullstream: null },
      []],
    ['--nullstream false',
      { nullstream: null },
      []],
    ['--notadate=2011-01-25',
      { notadate: '2011-01-25' },
      []],
    ['--date 2011-01-25',
      { date: new Date('2011-01-25') },
      []],
    ['--date xxxxxxxxxx', // invalid date -> NaN
      {},
      []],
    ['--registry https://github.com',
      { registry: 'https://github.com/' },
      []],
    ['-cl 1',
      { config: true, length: 1 },
      [],
      { config: Boolean, length: Number, clear: Boolean },
      { c: '--config', l: '--length' }],
    ['--acount bla',
      { acount: true },
      ['bla'],
      { account: Boolean, credentials: Boolean, options: String },
      { a: '--account', c: '--credentials', o: '--options' }],
    ['--clear',
      { clear: true },
      [],
      { clear: Boolean, con: Boolean, len: Boolean, exp: Boolean, add: Boolean, rep: Boolean },
      { c: '--con', l: '--len', e: '--exp', a: '--add', r: '--rep' }],
    ['--file -',
      { file: '-' },
      [],
      { file: String },
      {}],
    ['--file -',
      { file: true },
      ['-'],
      { file: Boolean },
      {}],
    ['--path',
      { path: null },
      []],
    ['--path .',
      { path: process.cwd() },
      []],
  ]
  for (const params of paramsToTest) {
    const argv = params[0].split(/\s+/)
    const opts = params[1]
    const rem = params[2]
    const actual = nopt(params[3] || types, params[4] || shorthands, argv, 0)
    const parsed = actual.argv
    delete actual.argv
    for (const i in opts) {
      const e = JSON.stringify(opts[i])
      const a = JSON.stringify(actual[i] === undefined ? null : actual[i])
      if (e && typeof e === 'object') {
        assert.deepStrictEqual(e, a)
      } else {
        assert.strictEqual(e, a)
      }
    }
    assert.deepStrictEqual(rem, parsed.remain)
  }
})

test('argv toString()', () => {
  const parsed = nopt({ key: String }, {}, ['--key', 'myvalue'], 0)
  assert.deepStrictEqual(parsed.argv.toString(), '"--key" "myvalue"')
})

test('custom invalidHandler', t => {
  t.after(() => {
    delete nopt.invalidHandler
  })
  nopt.invalidHandler = (k, v) => {
    assert.strictEqual(k, 'key')
    assert.strictEqual(v, 'nope')
  }
  nopt({ key: Number }, {}, ['--key', 'nope'], 0)
})

test('custom unknownHandler string', t => {
  t.after(() => {
    delete nopt.unknownHandler
  })
  nopt.unknownHandler = (k, next) => {
    assert.strictEqual(k, 'x')
    assert.strictEqual(next, 'null')
  }
  nopt({}, {}, ['--x', 'null'], 0)
})

test('custom unknownHandler boolean', t => {
  t.after(() => {
    delete nopt.unknownHandler
  })
  nopt.unknownHandler = (k, next) => {
    assert.strictEqual(k, 'x')
    assert.strictEqual(next, undefined)
  }
  nopt({}, {}, ['--x', 'false'], 0)
})

test('custom normal abbrevHandler', t => {
  t.after(() => {
    delete nopt.abbrevHandler
  })
  nopt.abbrevHandler = (short, long) => {
    assert.match(short, /shor/)
    assert.match(long, /shorthand/)
  }
  nopt({ shorthand: Boolean }, {}, ['--short', 'true'], 0)
})

test('custom shorthand abbrevHandler', t => {
  t.after(() => {
    delete nopt.abbrevHandler
  })
  nopt.abbrevHandler = (short, long) => {
    assert.match(short, /shor/)
    assert.match(long, /shorthand/)
  }
  nopt({
    longhand: Boolean,
  }, { shorthand: '--longhand' },
  ['--short', 'true'], 0)
})

test('numbered boolean', () => {
  const parsed = nopt({ key: [Boolean, String] }, {}, ['--key', '0'], 0)
  assert.deepStrictEqual(parsed.key, false)
})

test('false string boolean', () => {
  const parsed = nopt({ key: [Boolean, String] }, {}, ['--key', 'false'], 0)
  assert.deepStrictEqual(parsed.key, false)
})

test('true string boolean', () => {
  const parsed = nopt({ key: [Boolean, String] }, {}, ['--key', 'true'], 0)
  assert.deepStrictEqual(parsed.key, true)
})

test('null string boolean', () => {
  const parsed = nopt({ key: [Boolean, String] }, {}, ['--key', 'null'], 0)
  assert.deepStrictEqual(parsed.key, false)
})

test('other string boolean', () => {
  const parsed = nopt({ key: [Boolean, String] }, {}, ['--key', 'yes'], 0)
  assert.deepStrictEqual(parsed.key, true)
})

test('number boolean', () => {
  const parsed = nopt({ key: [Boolean, Number] }, {}, ['--key', '100'], 0)
  assert.deepStrictEqual(parsed.key, true)
})

test('no args', (t) => {
  const _argv = process.argv
  t.after(() => process.argv = _argv)
  process.argv = ['', '', 'a']
  assert.deepStrictEqual(nopt(), { argv: { remain: ['a'], cooked: ['a'], original: ['a'] } })
})
