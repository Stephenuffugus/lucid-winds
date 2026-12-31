/* Loads all tuning data. Balance passes edit data/*.json, never code. */
import { S } from './state.js';
import { ART_V } from './sprites.js';

async function j(url) {
  const r = await fetch(url + '?v=' + (/economy|seasons|worlds|tracks/.test(url) ? 'wd1229' : ART_V));
  if (!r.ok) throw new Error(url + ' -> ' + r.status);
  return r.json();
}

export async function loadData() {
  const [economy, parts, cosmetics, trackIndex, seasons, far] = await Promise.all([
    j('data/economy.json'), j('data/parts.json'), j('data/cosmetics.json'),
    j('data/tracks/index.json'), j('data/seasons.json'), j('data/worlds.json'),
  ]);
  const tracks = await Promise.all(trackIndex.map(id => j('data/tracks/' + id + '.json')));
  tracks.push(...far);                       // tracks 13 to 48: the nine far worlds, one file
  S.DATA = { economy, parts, cosmetics, tracks, seasons };
  return S.DATA;
}
