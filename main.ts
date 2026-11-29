// RANGKAI — penyerahan entri make.fun best-physics-sandbox-game-20261129-0300.
// Program ini menyalin folder game/ dan screenshots/ ke direktori keluaran
// (MAKEFUN_OUTPUT_DIR, atau /output di dalam grader) lalu menulis dossier.json
// memakai buildDossier dari vendor make.fun. Jalan tanpa argumen dan
// deterministik: dua run dari pohon yang sama menghasilkan byte yang sama.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const folderRepo = fileURLToPath(new URL('.', import.meta.url));
const folderKeluar = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const batasDossier: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function salinFolderSumber(nama: string, wajib: boolean): void {
  const sumber = join(folderRepo, nama);
  const tujuan = join(folderKeluar, nama);
  if (!existsSync(sumber)) {
    if (wajib) throw new Error(`folder ${nama}/ tidak ditemukan di samping main.ts`);
    mkdirSync(tujuan, { recursive: true });
    return;
  }
  rmSync(tujuan, { recursive: true, force: true });
  cpSync(sumber, tujuan, { recursive: true });
}

function serahkanEntriRangkai(): void {
  mkdirSync(folderKeluar, { recursive: true });
  salinFolderSumber('game', true);
  salinFolderSumber('screenshots', false);
  try {
    writeFileSync(join(folderKeluar, 'dossier.json'), buildDossier(folderKeluar, batasDossier));
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`RANGKAI: dossier ditolak (${err.limit ?? 'aturan dossier'}): ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

serahkanEntriRangkai();
