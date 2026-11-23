// ==========================================================================
// Room 33 — Crédits des disques, récupérés AU BUILD.
// - MusicBrainz (base libre) : production, mixage, mastering, musiciens. L'album est retrouvé par son
//   code-barres (UPC). Souvent incomplet pour les sorties récentes : on affiche ce qu'on trouve.
// - Spotify : la ligne ℗ (label et année). Son API ne donne pas les crédits des musiciens.
// Mémoire entre builds dans node_modules/.cache/room33 (MusicBrainz limite à 1 demande par seconde).
// Les crédits saisis dans l'admin passent toujours devant.
// ==========================================================================
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { jetonApplication } from './spotify';

export interface Credits { roles: [string, string][]; phono?: string }
type Entree = { cle: string; upc?: string; spotifyId?: string };
type Memoire = Record<string, { date: number; mb?: [string, string][] | null; phono?: string | null }>;

const DOSSIER = 'node_modules/.cache/room33';
const FICHIER = `${DOSSIER}/credits.json`;
let memoire: Memoire = {};
try { memoire = JSON.parse(readFileSync(FICHIER, 'utf8')); } catch { /* premier build */ }
const sauver = () => { try { mkdirSync(DOSSIER, { recursive: true }); writeFileSync(FICHIER, JSON.stringify(memoire)); } catch { /* pas grave */ } };
const JOUR = 86400000;

// ---------- MusicBrainz ----------
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
let derniere = 0, echecs = 0;
async function mb(chemin: string): Promise<any> {
  if (echecs >= 3) throw new Error('MusicBrainz injoignable');
  const attente = derniere + 1100 - Date.now();
  if (attente > 0) await pause(attente);
  derniere = Date.now();
  try {
    const r = await fetch('https://musicbrainz.org/ws/2' + chemin, { headers: { 'User-Agent': 'Room33/1.0 ( https://dev--room-33.netlify.app )', Accept: 'application/json' }, signal: AbortSignal.timeout(10000) });
    if (r.status === 503) { await pause(2000); return mb(chemin); }
    if (!r.ok) throw new Error('MusicBrainz ' + r.status);
    return r.json();
  } catch (e) { echecs++; throw e; }
}

// noms d'instruments MusicBrainz (anglais) → français
const INSTRUMENTS: Record<string, string> = {
  'bass guitar': 'Basse', 'electric bass guitar': 'Basse', 'double bass': 'Contrebasse', bass: 'Basse',
  drums: 'Batterie', 'drum set': 'Batterie', percussion: 'Percussions', 'drum machine': 'Boîte à rythmes',
  piano: 'Piano', 'electric piano': 'Piano électrique', 'Rhodes piano': 'Rhodes', keyboard: 'Claviers', 'Hammond organ': 'Orgue', organ: 'Orgue', synthesizer: 'Synthés',
  guitar: 'Guitare', 'electric guitar': 'Guitare', 'acoustic guitar': 'Guitare acoustique',
  saxophone: 'Saxophone', 'tenor saxophone': 'Saxophone', 'alto saxophone': 'Saxophone', trumpet: 'Trompette', trombone: 'Trombone', flute: 'Flûte',
  strings: 'Cordes', violin: 'Violon', viola: 'Alto', cello: 'Violoncelle', harp: 'Harpe', vibraphone: 'Vibraphone',
};
const ORDRE = ['Production', 'Mixage', 'Mastering'];

function lireRelations(rels: any[] = [], roles: Map<string, Map<string, number>>) {
  for (const r of rels) {
    const nom = r.artist?.name; if (!nom) continue;
    let role: string | undefined;
    if (r.type === 'producer') role = 'Production';
    else if (r.type === 'mix') role = 'Mixage';
    else if (r.type === 'mastering') role = 'Mastering';
    else if (r.type === 'instrument') { const a = (r.attributes ?? []).find((x: string) => INSTRUMENTS[x] || INSTRUMENTS[x.toLowerCase()]); role = a ? (INSTRUMENTS[a] ?? INSTRUMENTS[a.toLowerCase()]) : undefined; }
    else if (r.type === 'vocal' && (r.attributes ?? []).includes('background vocals')) role = 'Chœurs';
    if (!role) continue;
    const m = roles.get(role) ?? new Map<string, number>();
    m.set(nom, (m.get(nom) ?? 0) + 1);
    roles.set(role, m);
  }
}

async function creditsMusicBrainz(upc: string): Promise<[string, string][]> {
  const recherche = await mb(`/release/?query=barcode:${encodeURIComponent(upc)}&fmt=json&limit=1`);
  const id = recherche.releases?.[0]?.id;
  if (!id) return [];
  const sortie = await mb(`/release/${id}?inc=artist-rels+recordings+recording-level-rels&fmt=json`);
  const roles = new Map<string, Map<string, number>>();
  lireRelations(sortie.relations, roles);
  for (const media of sortie.media ?? []) for (const t of media.tracks ?? []) lireRelations(t.recording?.relations, roles);
  // les rôles de studio d'abord, puis les instruments (les plus présents sur l'album en premier) ; 4 noms max par rôle
  const tries = [...roles.entries()].sort(([a, ma], [b, mb2]) => {
    const ia = ORDRE.indexOf(a), ib = ORDRE.indexOf(b);
    if (ia >= 0 || ib >= 0) return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    return [...mb2.values()].reduce((s, n) => s + n, 0) - [...ma.values()].reduce((s, n) => s + n, 0);
  });
  return tries.slice(0, 8).map(([role, noms]) => {
    const liste = [...noms.entries()].sort((a, b) => b[1] - a[1]).map(([n]) => n);
    return [role, liste.slice(0, 4).join(', ') + (liste.length > 4 ? ` et ${liste.length - 4} autre${liste.length > 5 ? 's' : ''}` : '')] as [string, string];
  });
}

// ---------- Spotify : ligne ℗ ----------
const phonogramme = (c?: { text: string; type: string }[]) => {
  const p = c?.find((x) => x.type === 'P') ?? c?.find((x) => x.type === 'C');
  if (!p?.text) return undefined;
  const t = p.text.trim();
  return /^(℗|©|\(P\)|\(C\))/i.test(t) ? t.replace(/^\(P\)/i, '℗').replace(/^\(C\)/i, '©') : `${p.type === 'P' ? '℗' : '©'} ${t}`;
};

export async function creditsAlbums(liste: Entree[]): Promise<Map<string, Credits>> {
  const res = new Map<string, Credits>();
  const jeton = liste.some((d) => d.spotifyId) ? await jetonApplication() : null;
  for (const d of liste) {
    const cle = d.upc || d.spotifyId || d.cle;
    const m = memoire[cle] ?? { date: 0 };
    // à redemander : jamais demandé, ou rien trouvé et plus de 7 jours (MusicBrainz se complète avec le temps)
    const vieux = Date.now() - m.date > 7 * JOUR;
    if (d.upc && (m.mb === undefined || (m.mb === null && vieux) || (m.mb?.length === 0 && vieux))) {
      try { m.mb = await creditsMusicBrainz(d.upc); m.date = Date.now(); } catch { /* injoignable : on garde l'ancien */ }
    }
    if (d.spotifyId && jeton?.ok && (m.phono === undefined || (m.phono === null && vieux))) {
      try {
        const r = await fetch(`https://api.spotify.com/v1/albums/${d.spotifyId}?market=FR`, { headers: { Authorization: `Bearer ${jeton.jeton}` }, signal: AbortSignal.timeout(10000) });
        if (r.ok) { m.phono = phonogramme((await r.json()).copyrights) ?? null; m.date = m.date || Date.now(); }
      } catch { /* pas grave */ }
    }
    memoire[cle] = m;
    res.set(d.cle, { roles: m.mb ?? [], phono: m.phono ?? undefined });
  }
  sauver();
  return res;
}
