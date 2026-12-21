#!/usr/bin/env node
import {
  listInverters,
  listBatteries,
  findInverter,
  findBattery,
  findPairing,
  searchPinouts,
} from '../src/index.mjs';

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const cleanArgs = args.filter((a) => a !== '--json');
const [cmd, a, b] = cleanArgs;

function usage() {
  console.log(`bms-pinout - RJ45 CAN/RS485 BMS pinout and inverter-battery pairing lookup

Usage:
  bms-pinout inverter <query> [--json]
  bms-pinout battery <query> [--json]
  bms-pinout pair <inverter> <battery> [--json]
  bms-pinout search <query> [--json]
  bms-pinout list <inverters|batteries> [brand] [--json]`);
}

if (!cmd || cmd === '-h' || cmd === '--help') {
  usage();
  process.exit(0);
}

if (cmd === 'list') {
  const rows = a === 'batteries' ? listBatteries(b) : listInverters(b);
  if (asJson) {
    console.log(JSON.stringify(rows, null, 2));
  } else {
    for (const r of rows) {
      const pins = r.canPins && r.canPins.length ? `CAN:${r.canPins.join('/')}` : 'CAN:-';
      console.log(`${r.slug.padEnd(32)} ${r.voltageClass.padEnd(10)} ${pins.padEnd(10)} ${r.fullName}`);
    }
  }
  process.exit(0);
}

if (cmd === 'inverter') {
  const inv = findInverter(a);
  if (!inv) {
    console.error(`Inverter not found: ${a || ''}`);
    process.exit(1);
  }
  if (asJson) {
    console.log(JSON.stringify(inv, null, 2));
  } else {
    console.log(`${inv.fullName} (${inv.voltageClass}, ${inv.ratedPowerKw} kW, ${inv.phases})`);
    console.log(`Protocol : ${inv.commProtocol} (${inv.protocolFamily})`);
    console.log(`RJ45     : ${inv.rj45Pinout}`);
    console.log(`BMS Code : ${inv.bmsCodeNote}`);
  }
  process.exit(0);
}

if (cmd === 'battery') {
  const bat = findBattery(a);
  if (!bat) {
    console.error(`Battery not found: ${a || ''}`);
    process.exit(1);
  }
  if (asJson) {
    console.log(JSON.stringify(bat, null, 2));
  } else {
    console.log(`${bat.fullName} (${bat.voltageClass}, ${bat.capacityKwh} kWh)`);
    console.log(`Port     : ${bat.commPort}`);
    console.log(`RJ45     : ${bat.canPinout}`);
    console.log(`Protocol : ${bat.protocolCode}`);
    console.log(`DIP      : ${bat.dipSwitchNote}`);
  }
  process.exit(0);
}

if (cmd === 'pair') {
  const res = findPairing(a, b);
  if (!res) {
    console.error(`Could not match inverter "${a || ''}" and battery "${b || ''}"`);
    process.exit(1);
  }
  if (asJson) {
    console.log(JSON.stringify(res, null, 2));
  } else {
    console.log(`Inverter : ${res.inverter.fullName}`);
    console.log(`Battery  : ${res.battery.fullName}`);
    if (res.pairing) {
      console.log(`Verdict  : ${res.pairing.verdict}`);
      console.log(`Cable    : ${res.pairing.cableType}`);
      console.log(`Pin Map  : ${res.pairing.pinMapping}`);
      console.log(`Inv Code : ${res.pairing.inverterCode}`);
      console.log(`Bat DIP  : ${res.pairing.batteryDip}`);
    } else {
      console.log(`Verdict  : No pre-verified pairing row; compare pinouts manually:`);
      console.log(`Inv RJ45 : ${res.inverter.rj45Pinout}`);
      console.log(`Bat RJ45 : ${res.battery.canPinout}`);
    }
  }
  process.exit(0);
}

if (cmd === 'search') {
  const res = searchPinouts(a);
  if (asJson) {
    console.log(JSON.stringify(res, null, 2));
  } else {
    console.log(`Inverters (${res.inverters.length}): ${res.inverters.map((x) => x.slug).join(', ') || 'none'}`);
    console.log(`Batteries (${res.batteries.length}): ${res.batteries.map((x) => x.slug).join(', ') || 'none'}`);
  }
  process.exit(0);
}

usage();
process.exit(1);
