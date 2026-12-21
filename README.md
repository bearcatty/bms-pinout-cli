# bms-pinout-cli

Zero-dependency Node.js CLI and MIT JSON dataset for looking up solar hybrid inverter and LiFePO4 battery RJ45 CAN/RS485 BMS pinouts, DIP switch settings, and verified cable pairings.

Covers 26 hybrid inverters (Deye, Victron, Sol-Ark, EG4, SMA, Fronius, Growatt, Sungrow, GoodWe, Luxpower), 22 LiFePO4 batteries (Pylontech, BYD, Seplos, JK BMS, EG4, SOK, Dyness, Pytes), and 50 verified closed-loop pairings.

Interactive web lookup and full charts: https://bmsmatch.com/

## Requirements

- Node.js 18 or newer
- No external npm dependencies

## CLI Usage

```bash
# Look up an inverter RJ45 BMS port pinout
node bin/bms-pinout.mjs inverter SUN-5K-SG03LP1

# Look up a battery CAN/RS485 pinout and DIP switches
node bin/bms-pinout.mjs battery pylontech-us5000

# Check a verified inverter + battery cable pairing
node bin/bms-pinout.mjs pair deye-sun-5k-sg03lp1 pylontech-us5000

# Machine-readable JSON output
node bin/bms-pinout.mjs pair deye-sun-5k-sg03lp1 pylontech-us5000 --json

# List all inverters or filter by brand
node bin/bms-pinout.mjs list inverters deye
node bin/bms-pinout.mjs list batteries pylontech
```

## JavaScript API

```js
import { findInverter, findBattery, findPairing } from './src/index.mjs';

const inv = findInverter('SUN-5K-SG03LP1');
const bat = findBattery('US5000');
const match = findPairing('deye-sun-5k-sg03lp1', 'pylontech-us5000');

console.log(inv.canPins);           // [4, 5]
console.log(match.pairing.cableType); // 'straight_through'
```

## Running Tests

```bash
npm test
```

## Safety Note

Always power down both the inverter and battery breaker before crimping or plugging in custom RJ45 communication cables. Verify pin 1 orientation on the physical jack with a multimeter before applying power.

## License

MIT (see `LICENSE`).
