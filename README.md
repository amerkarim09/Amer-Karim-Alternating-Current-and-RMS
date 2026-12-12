# Amer Karim · Alternating Current and RMS

Peak against rms, the period behind the frequency, the value at an instant, the three powers, and the energy a load uses. In Arabic, for the Thanawiya electricity chapter.

**Live:** https://amerkarim09.github.io/Amer-Karim-Alternating-Current-and-RMS/

## What it does

One source drives all four cards: a peak voltage, a peak current and a frequency.

1. **Peak and rms.** `V_rms = V_peak/√2`, both ways. A 325 V peak gives 230 V rms, which is the mains, and the period comes out with it.
2. **The three powers.** Apparent `S = V_rms·I_rms`, real `P = S·cos φ` and reactive `Q = S·sin φ`. At a power factor of 0.9 the 1150 VA load delivers 1035 W, and the page shows the 501 var that does no work.
3. **The value at an instant.** `v = V_peak sin(2πft)` with the angle and the position in the cycle, so a quarter cycle is the peak and a half cycle is back to zero and then negative.
4. **Energy and resistance.** The kilowatt hours over a number of hours, and the resistance that would take the same rms current, which is how a heater is rated.

A zero or negative peak value or frequency, a power factor outside 0 to 1, and a negative time or number of hours are refused in Arabic.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
AC.rms(325, 7.07)               // 229.8 V, 5.0 A
AC.timing(50).periodMs          // 20 ms
AC.instant(325, 50, 0.005)      // 325 V at a quarter cycle
AC.power(230, 5, 0.9)           // 1035 W of 1150 VA
AC.energy(1035, 4).kwh          // 4.14 kWh
```

## Tests

```bash
npm test
```

Eleven tests with the built-in `node:test` runner: the mains pair, the square root of two both ways, the twenty millisecond cycle, the wave at a quarter, half and three-quarter cycle, the 0.9 power factor with its reactive part, the extremes of one and zero, the 4.14 kWh, the 46 ohm heater, nine refusals with their Arabic messages, the library in a bare `vm` context, and the page loading that same library without taking the root itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
