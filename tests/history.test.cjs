const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function context(raw, unavailable = false) {
    let stored = raw;
    const storage = {
        getItem() { if (unavailable) throw Error('blocked'); return stored; },
        setItem(key, value) { if (unavailable) throw Error('blocked'); stored = value; },
        removeItem() { if (unavailable) throw Error('blocked'); stored = null; }
    };
    const ctx = vm.createContext({
        window: {}, document: { addEventListener() {} }, localStorage: storage
    });
    vm.runInContext(fs.readFileSync('static/js/app.js', 'utf8'), ctx);
    return {
        run: source => vm.runInContext(source, ctx),
        stored: () => stored
    };
}

test('malformed or unavailable storage is harmless', () => {
    for (const raw of [null, '{', 'null', '{}', '"string"', ' '.repeat(100001)]) {
        assert.equal(context(raw).run('readHistory().length'), 0);
    }
    assert.equal(context(null, true).run('readHistory().length'), 0);
    assert.doesNotThrow(() => context(null, true).run('saveResult({download: 12})'));
});

test('history rejects invalid dates and normalizes untrusted metrics', () => {
    const ctx = context(JSON.stringify([
        null, { timestamp: 'not a date' }, { timestamp: 9007199254740991 },
        { timestamp: 1000, download: '<img>', upload: -1, latency: 12, jitter: null }
    ]));
    const result = JSON.parse(ctx.run('JSON.stringify(readHistory())'));
    assert.deepEqual(result, [{ timestamp: 1000, download: null, upload: null, latency: 12, jitter: null }]);
});

test('history stays bounded and can recover from corrupt data', () => {
    const ctx = context('{}');
    ctx.run('for (let i = 0; i < 60; i++) saveResult({download: i, latency: 3})');
    const result = JSON.parse(ctx.stored());
    assert.equal(result.length, 50);
    assert.equal(result[0].download, 59);
    assert.equal(result[49].download, 10);
});

test('formatters handle unavailable metrics and preserve units', () => {
    const ctx = context(null);
    assert.equal(ctx.run('formatLatency("bad")'), '--');
    assert.equal(ctx.run('formatSpeed(null)'), '--');
    assert.equal(ctx.run('formatSpeed(500)'), '500');
    assert.equal(ctx.run('getSpeedUnit(500)'), 'bps');
    assert.equal(ctx.run('getSpeedUnit(1e12)'), 'Tbps');
});
