/*
 * Alternating current: peak against rms, the period behind the frequency, the value at an
 * instant, the three powers, and the energy a load uses over a number of hours.
 * Every number on the page comes from this file, and the tests run this file.
 * Amer Karim - MIT
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AC = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function fail(message) { throw new Error(message); }

  function positive(value, message) {
    var v = Number(value);
    if (!isFinite(v) || v <= 0) fail(message);
    return v;
  }

  function factor(value) {
    var p = Number(value);
    if (!isFinite(p) || p < 0 || p > 1) fail('معامل القدرة لازم يكون بين صفر و1');
    return p;
  }

  /* Peak to rms is a square root of two, which is where the 230 V mains comes from a 325 V peak. */
  function rms(peakVoltage, peakCurrent) {
    var vp = positive(peakVoltage, 'أقصى قيمة للجهد لازم تكون أكبر من صفر');
    var ip = peakCurrent === undefined || peakCurrent === null || peakCurrent === '' ? null : positive(peakCurrent, 'أقصى قيمة للتيار لازم تكون أكبر من صفر');
    return {
      voltageRms: vp / Math.SQRT2,
      currentRms: ip === null ? null : ip / Math.SQRT2,
      peakVoltage: vp,
      peakCurrent: ip
    };
  }

  /* The period that goes with a frequency, and the time an angle of one radian takes. */
  function timing(frequencyHz) {
    var f = positive(frequencyHz, 'التردد لازم يكون أكبر من صفر');
    return { periodS: 1 / f, periodMs: 1000 / f, omega: 2 * Math.PI * f };
  }

  /* The value of the wave at an instant: v = Vp sin(2 pi f t). */
  function instant(peakVoltage, frequencyHz, timeS) {
    var vp = positive(peakVoltage, 'أقصى قيمة للجهد لازم تكون أكبر من صفر');
    var f = positive(frequencyHz, 'التردد لازم يكون أكبر من صفر');
    var t = Number(timeS);
    if (!isFinite(t) || t < 0) fail('الزمن مش ممكن يكون سالب');
    var angle = 2 * Math.PI * f * t;
    var v = vp * Math.sin(angle);
    var period = 1 / f;
    return { voltage: v, angleRad: angle, fractionOfCycle: (t % period) / period };
  }

  /* Real power, apparent power and reactive power, from the power factor. */
  function power(voltageRms, currentRms, powerFactor) {
    var v = positive(voltageRms, 'القيمة الفعالة للجهد لازم تكون أكبر من صفر');
    var i = positive(currentRms, 'القيمة الفعالة للتيار لازم تكون أكبر من صفر');
    var pf = factor(powerFactor);
    var apparent = v * i;
    var real = apparent * pf;
    var reactive = apparent * Math.sqrt(Math.max(0, 1 - pf * pf));
    return { realW: real, apparentVa: apparent, reactiveVar: reactive, powerFactor: pf };
  }

  /* The energy a load takes over a number of hours, in joules and in kilowatt hours. */
  function energy(realPowerW, hours) {
    var p = positive(realPowerW, 'القدرة لازم تكون أكبر من صفر');
    var h = Number(hours);
    if (!isFinite(h) || h < 0) fail('عدد الساعات مش ممكن يكون سالب');
    return { kwh: p * h / 1000, joules: p * h * 3600 };
  }

  /* The resistance that would take the same rms current, which is what a heater is rated at. */
  function equivalentResistance(voltageRms, currentRms) {
    var v = positive(voltageRms, 'القيمة الفعالة للجهد لازم تكون أكبر من صفر');
    var i = positive(currentRms, 'القيمة الفعالة للتيار لازم تكون أكبر من صفر');
    return { resistanceOhm: v / i, peakVoltage: v * Math.SQRT2, peakCurrent: i * Math.SQRT2 };
  }

  return { rms: rms, timing: timing, instant: instant, power: power, energy: energy, equivalentResistance: equivalentResistance };
});
