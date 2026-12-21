import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_PATH = path.resolve(__dirname, '../data/bms-pinouts.json');

const dataset = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
}

function matchesItem(item, query) {
  const q = norm(query);
  if (!q) return false;
  const hay = [item.slug, item.brand, item.model, item.fullName, ...(item.aliases || [])]
    .map(norm)
    .join(' ');
  return hay.includes(q);
}

export function listInverters(brand) {
  if (!brand) return dataset.inverters;
  const q = norm(brand);
  return dataset.inverters.filter((x) => norm(x.brand).includes(q));
}

export function listBatteries(brand) {
  if (!brand) return dataset.batteries;
  const q = norm(brand);
  return dataset.batteries.filter((x) => norm(x.brand).includes(q));
}

export function listPairings() {
  return dataset.pairings;
}

export function findInverter(query) {
  const q = norm(query);
  return (
    dataset.inverters.find((x) => norm(x.slug) === q || norm(x.model) === q) ||
    dataset.inverters.find((x) => matchesItem(x, query)) ||
    null
  );
}

export function findBattery(query) {
  const q = norm(query);
  return (
    dataset.batteries.find((x) => norm(x.slug) === q || norm(x.model) === q) ||
    dataset.batteries.find((x) => matchesItem(x, query)) ||
    null
  );
}

export function findPairing(inverterQuery, batteryQuery) {
  const inv = findInverter(inverterQuery);
  const bat = findBattery(batteryQuery);
  if (!inv || !bat) return null;
  const pairing =
    dataset.pairings.find((p) => p.inverter === inv.slug && p.battery === bat.slug) || null;
  return { inverter: inv, battery: bat, pairing };
}

export function searchPinouts(query) {
  return {
    inverters: dataset.inverters.filter((x) => matchesItem(x, query)),
    batteries: dataset.batteries.filter((x) => matchesItem(x, query)),
  };
}
