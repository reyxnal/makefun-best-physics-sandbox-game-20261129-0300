// contracts.js — enam kontrak RANGKAI: medan, tujuan, deteksi menang, dan skor.

import { pusatBenda } from './physics.js';
import { spawnPeti, spawnMuatan } from './parts.js';

export const DAFTAR_KONTRAK = [
  { id: 'bebas', nama: 'Free Build', petunjuk: 'Build anything. No limits, no score.' },
  { id: 'jembatan', nama: 'Bridge the Gorge', petunjuk: 'Carry the PAYLOAD across the gorge to the green zone.' },
  { id: 'antar', nama: 'Deliver the Payload', petunjuk: 'Bring the PAYLOAD to the green zone past the hill.' },
  { id: 'menara', nama: 'Tallest Tower', petunjuk: 'Stack parts past the yellow line and hold for 2 seconds.' },
  { id: 'runtuh', nama: 'Demolish the Target', petunjuk: 'Knock down the red-flag target tower.' },
  { id: 'tanjakan', nama: 'Ramp Climb', petunjuk: 'Bring any WHEEL to the green zone at the top of the ramp.' },
  { id: 'angkat', nama: 'Rescue Lift', petunjuk: 'Lift the PAYLOAD past the yellow rescue line.' },
];

export function kontrakDariId(id) {
  return DAFTAR_KONTRAK.find((k) => k.id === id) || DAFTAR_KONTRAK[0];
}

export function buatPlatformTanah(x, y, w, h, jenis = 'tanah') {
  return { x, y, w, h, jenis };
}

export function siapkanMedanKontrak(dunia, kontrakId, lebar, tinggi) {
  dunia.platform.length = 0;
  const dasar = tinggi - 70;
  if (kontrakId === 'jembatan') {
    dunia.platform.push(buatPlatformTanah(0, dasar, 430, 70));
    dunia.platform.push(buatPlatformTanah(760, dasar, lebar - 760, 70));
    dunia.platform.push(buatPlatformTanah(430, tinggi - 24, 330, 24, 'jurang'));
    spawnMuatan(dunia, 150, dasar - 30, 0, 'baja');
  } else if (kontrakId === 'antar') {
    dunia.platform.push(buatPlatformTanah(0, dasar, lebar, 70));
    dunia.platform.push(buatPlatformTanah(560, dasar - 70, 130, 70, 'bukit'));
    spawnMuatan(dunia, 140, dasar - 30, 0, 'baja');
  } else if (kontrakId === 'menara') {
    dunia.platform.push(buatPlatformTanah(0, dasar, lebar, 70));
  } else if (kontrakId === 'runtuh') {
    dunia.platform.push(buatPlatformTanah(0, dasar, lebar, 70));
    for (let tingkat = 0; tingkat < 5; tingkat++) {
      spawnPeti(dunia, 880, dasar - 24 - tingkat * 46, 0, 'kayu');
    }
    spawnPeti(dunia, 880, dasar - 24 - 5 * 46, 0, 'kaca');
  } else if (kontrakId === 'tanjakan') {
    dunia.platform.push(buatPlatformTanah(0, dasar, 520, 70));
    dunia.platform.push(buatPlatformTanah(520, dasar - 90, 220, 160, 'tanjakan'));
    dunia.platform.push(buatPlatformTanah(740, dasar - 180, lebar - 740, 250, 'puncak'));
  } else if (kontrakId === 'angkat') {
    dunia.platform.push(buatPlatformTanah(0, dasar, lebar, 70));
    spawnMuatan(dunia, 300, dasar - 30, 0, 'baja');
  } else {
    dunia.platform.push(buatPlatformTanah(0, dasar, lebar, 70));
  }
}

export function zonaTargetKontrak(kontrakId, lebar, tinggi) {
  const dasar = tinggi - 70;
  if (kontrakId === 'jembatan') return { x: 980, y: dasar - 90, w: 150, h: 90, label: 'TARGET' };
  if (kontrakId === 'antar') return { x: 980, y: dasar - 90, w: 150, h: 90, label: 'TARGET' };
  if (kontrakId === 'tanjakan') return { x: 930, y: dasar - 270, w: 180, h: 90, label: 'SUMMIT' };
  return null;
}

export function garisTujuanKontrak(kontrakId, tinggi) {
  if (kontrakId === 'menara') return { y: 300, label: 'TOWER LINE' };
  if (kontrakId === 'angkat') return { y: 330, label: 'RESCUE LINE' };
  return null;
}

function titikDiZona(x, y, zona) {
  return zona && x >= zona.x && x <= zona.x + zona.w && y >= zona.y && y <= zona.y + zona.h;
}

export function periksaKemenanganKontrak(keadaan, lebar, tinggi) {
  const { dunia, kontrakId } = keadaan;
  if (kontrakId === 'bebas') return null;
  const zona = zonaTargetKontrak(kontrakId, lebar, tinggi);
  const garis = garisTujuanKontrak(kontrakId, tinggi);
  if (kontrakId === 'jembatan' || kontrakId === 'antar') {
    for (const benda of dunia.benda) {
      if (!benda.muatan) continue;
      const pusat = pusatBenda(benda);
      if (titikDiZona(pusat.x, pusat.y, zona)) return { menang: true, pesan: 'PAYLOAD DELIVERED!', skor: 1000 };
    }
  }
  if (kontrakId === 'menara') {
    for (const benda of dunia.benda) {
      if (benda.jenis === 'muatan') continue;
      for (const p of benda.partikel) {
        if (p.y < garis.y) {
          keadaan.tahanMenara = (keadaan.tahanMenara || 0) + 1;
          if (keadaan.tahanMenara >= 120) return { menang: true, pesan: 'TOWER STANDS!', skor: 1200 };
          return null;
        }
      }
    }
    keadaan.tahanMenara = 0;
  }
  if (kontrakId === 'runtuh') {
    let tertinggi = Infinity;
    for (const benda of dunia.benda) {
      if (benda.jenis !== 'peti') continue;
      const pusat = pusatBenda(benda);
      if (pusat.x > 700) tertinggi = Math.min(tertinggi, pusat.y);
    }
    if (tertinggi > tinggi - 190) return { menang: true, pesan: 'TARGET DEMOLISHED!', skor: 900 };
  }
  if (kontrakId === 'tanjakan') {
    for (const benda of dunia.benda) {
      if (benda.jenis !== 'roda') continue;
      const pusat = pusatBenda(benda);
      if (titikDiZona(pusat.x, pusat.y, zona)) return { menang: true, pesan: 'SUMMIT REACHED!', skor: 1100 };
    }
  }
  if (kontrakId === 'angkat') {
    for (const benda of dunia.benda) {
      if (!benda.muatan) continue;
      const pusat = pusatBenda(benda);
      if (pusat.y < garis.y) return { menang: true, pesan: 'RESCUE COMPLETE!', skor: 1300 };
    }
  }
  return null;
}

export function hitungSkorKontrak(keadaan, skorDasar) {
  const jumlahBenda = keadaan.dunia.benda.length;
  const hemat = Math.max(0, 500 - jumlahBenda * 18);
  const waktu = Math.max(0, 400 - Math.floor((keadaan.langkahJalan || 0) / 6));
  return skorDasar + hemat + waktu;
}
