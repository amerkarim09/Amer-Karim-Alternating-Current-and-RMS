import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import AC from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const libSource = readFileSync(path.join(root, 'lib.js'), 'utf8');
const pageSource = readFileSync(path.join(root, 'index.html'), 'utf8');
const near = (got, want, tol) => Math.abs(got - want) <= tol;

test('a 325 V peak is 230 V rms, which is the mains', () => {
  const r = AC.rms(325, 7.07);
  assert.ok(near(r.voltageRms, 229.8, 0.2));
  assert.ok(near(r.currentRms, 5.0, 0.01));
});

test('the rms value is the peak over the square root of two, both ways', () => {
  const r = AC.rms(100, null);
  assert.ok(near(r.voltageRms * Math.SQRT2, 100, 1e-12));
  assert.equal(r.currentRms, null);
});

test('fifty hertz means twenty milliseconds a cycle', () => {
  const t = AC.timing(50);
  assert.ok(near(t.periodS, 0.02, 1e-12));
  assert.ok(near(t.periodMs, 20, 1e-12));
  assert.ok(near(t.omega, 314.159, 0.001));
});

test('the wave is at its peak a quarter of a cycle in and back to zero at half', () => {
  assert.ok(near(AC.instant(325, 50, 0.005).voltage, 325, 1e-9));
  assert.ok(near(AC.instant(325, 50, 0.01).voltage, 0, 1e-9));
  assert.ok(near(AC.instant(325, 50, 0.015).voltage, -325, 1e-9));
  assert.ok(near(AC.instant(325, 50, 0.005).fractionOfCycle, 0.25, 1e-12));
});

test('a power factor of 0.9 gives 1035 W from 1150 VA', () => {
  const p = AC.power(230, 5, 0.9);
  assert.ok(near(p.apparentVa, 1150, 1e-9));
  assert.ok(near(p.realW, 1035, 1e-9));
  assert.ok(near(p.reactiveVar, 501.4, 0.2));
});

test('a power factor of one wastes nothing and of zero delivers nothing', () => {
  assert.ok(near(AC.power(230, 5, 1).reactiveVar, 0, 1e-9));
  assert.ok(near(AC.power(230, 5, 0).realW, 0, 1e-12));
});

test('1035 W for four hours is 4.14 kWh', () => {
  const e = AC.energy(1035, 4);
  assert.ok(near(e.kwh, 4.14, 1e-9));
  assert.ok(near(e.joules, 14904000, 1));
});

test('a heater taking 5 A at 230 V is 46 ohms', () => {
  const r = AC.equivalentResistance(230, 5);
  assert.ok(near(r.resistanceOhm, 46, 1e-9));
  assert.ok(near(r.peakVoltage, 325.27, 0.01));
});

test('every refusal carries its Arabic message', () => {
  assert.throws(() => AC.rms(0, 5), /أقصى قيمة للجهد لازم تكون أكبر من صفر/);
  assert.throws(() => AC.rms(325, 0), /أقصى قيمة للتيار لازم تكون أكبر من صفر/);
  assert.throws(() => AC.timing(0), /التردد لازم يكون أكبر من صفر/);
  assert.throws(() => AC.instant(325, 50, -1), /الزمن مش ممكن يكون سالب/);
  assert.throws(() => AC.power(230, 5, 1.2), /معامل القدرة لازم يكون بين صفر و1/);
  assert.throws(() => AC.power(230, 0, 0.9), /القيمة الفعالة للتيار لازم تكون أكبر من صفر/);
  assert.throws(() => AC.energy(0, 4), /القدرة لازم تكون أكبر من صفر/);
  assert.throws(() => AC.energy(1035, -1), /عدد الساعات مش ممكن يكون سالب/);
  assert.throws(() => AC.equivalentResistance(0, 5), /القيمة الفعالة للجهد لازم تكون أكبر من صفر/);
});

test('the library works in a bare context with no module object', () => {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(libSource, sandbox);
  assert.ok(sandbox.AC);
  assert.ok(near(sandbox.AC.rms(325, 5).voltageRms, 229.8, 0.2));
});

test('the page loads the same library and does no arithmetic of its own', () => {
  const tags = pageSource.match(/<script src="lib\.js[^"]*"><\/script>/g) || [];
  assert.equal(tags.length, 1);
  ['AC.rms', 'AC.timing', 'AC.instant', 'AC.power', 'AC.energy', 'AC.equivalentResistance'].forEach((call) => {
    assert.ok(pageSource.includes(call), 'the page must call ' + call);
  });
  assert.ok(!/Math\.SQRT2/.test(pageSource), 'the page must not take the root itself');
});
