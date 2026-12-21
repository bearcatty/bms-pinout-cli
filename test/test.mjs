import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  listInverters,
  listBatteries,
  listPairings,
  findInverter,
  findBattery,
  findPairing,
} from '../src/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BIN = path.resolve(__dirname, '../bin/bms-pinout.mjs');

test('dataset contains 26 inverters, 22 batteries, and 50 pairings with valid RJ45 pins', () => {
  const invs = listInverters();
  const bats = listBatteries();
  const pairs = listPairings();
  assert.equal(invs.length, 26);
  assert.equal(bats.length, 22);
  assert.equal(pairs.length, 50);

  for (const inv of invs) {
    assert.ok(inv.slug && inv.fullName && inv.rj45Pinout);
    for (const p of inv.canPins || []) {
      assert.ok(p >= 1 && p <= 8, `Invalid CAN pin ${p} on ${inv.slug}`);
    }
  }
  for (const bat of bats) {
    assert.ok(bat.slug && bat.fullName && bat.canPinout);
    for (const p of bat.canPins || []) {
      assert.ok(p >= 1 && p <= 8, `Invalid CAN pin ${p} on ${bat.slug}`);
    }
  }
});

test('verified Deye SUN-5K-SG03LP1 + Pylontech US5000 closed-loop pairing resolves', () => {
  const inv = findInverter('SUN-5K-SG03LP1');
  const bat = findBattery('US5000');
  assert.equal(inv.slug, 'deye-sun-5k-sg03lp1');
  assert.deepEqual(inv.canPins, [4, 5]);
  assert.equal(bat.slug, 'pylontech-us5000');

  const res = findPairing('deye-sun-5k-sg03lp1', 'pylontech-us5000');
  assert.ok(res && res.pairing);
  assert.equal(res.pairing.verdict, 'verified_closed_loop');
  assert.equal(res.pairing.cableType, 'straight_through');
});

test('CLI pair command outputs valid JSON', () => {
  const out = execFileSync(process.execPath, [BIN, 'pair', 'deye-sun-5k-sg03lp1', 'pylontech-us5000', '--json'], {
    encoding: 'utf8',
  });
  const parsed = JSON.parse(out);
  assert.equal(parsed.inverter.slug, 'deye-sun-5k-sg03lp1');
  assert.equal(parsed.battery.slug, 'pylontech-us5000');
  assert.equal(parsed.pairing.cableType, 'straight_through');
});
