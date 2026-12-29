import test from 'node:test';
import assert from 'node:assert/strict';
import { computeFragmentConfigs, dampVfxValue } from './sculptureFragments';

test('computeFragmentConfigs produces 12 normalized outward fragments with valid subject UV tiles', () => {
  const fragments = computeFragmentConfigs(12);
  assert.equal(fragments.length, 12);

  for (const frag of fragments) {
    const normLen = Math.hypot(frag.normal[0], frag.normal[1], frag.normal[2]);
    assert.ok(Math.abs(normLen - 1) < 1e-6, 'normal must be unit length');
    assert.ok(frag.explodedRadius > frag.assembledRadius, 'exploded radius must exceed assembled shell');

    const [uMin, vMin, uMax, vMax] = frag.uvRect;
    assert.ok(uMin >= 0 && uMax <= 1 && uMax > uMin, 'valid U range');
    assert.ok(vMin >= 0 && vMax <= 1 && vMax > vMin, 'valid V range');
  }
});

test('dampVfxValue smoothly approaches target and snaps cleanly near convergence', () => {
  let value = 0;
  for (let i = 0; i < 40; i++) {
    value = dampVfxValue(value, 1, 6.5, 0.016);
  }
  assert.ok(value > 0.95 && value <= 1);

  const snapped = dampVfxValue(0.9998, 1, 6.5, 0.016);
  assert.equal(snapped, 1);
});
