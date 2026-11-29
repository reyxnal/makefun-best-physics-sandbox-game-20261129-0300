// contracts.js — enam kontrak RANGKAI: medan, tujuan, deteksi menang, dan skor.

import { pusatBenda } from './physics.js';
import { spawnPeti, spawnMuatan } from './parts.js';

export const DAFTAR_KONTRAK = [
  { id: 'bebas', nama: 'Main Bebas', petunjuk: 'Bangun apa saja. Tanpa batas, tanpa skor.' },
  { id: 'jembatan', nama: 'Jembatan Jurang', petunjuk: 'Antar MUATAN menyeberangi jurang ke zona hijau.' },
  { id: 'antar', nama: 'Antar Muatan', petunjuk: 'Bawa MUATAN ke zona hijau di seberang bukit.' },
  { id: 'menara', nama: 'Menara Tertinggi', petunjuk: 'Tumpuk benda melewati garis kuning dan tahan 2 detik.' },
  { id: 'runtuh', nama: 'Runtuhkan Target', petunjuk: 'Robohkan menara target berbendera merah.' },
  { id: 'tanjakan', nama: 'Tanjakan Kendaraan', petunjuk: 'Bawa RODA apa pun ke zona hijau di puncak tanjakan.' },
  { id: 'angkat', nama: 'Angkat Penyelamatan', petunjuk: 'Angkat MUATAN melewati garis kuning penyelamatan.' },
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
  if (kontrakId === 'tanjakan') return { x: 930, y: dasar - 270, w: 180, h: 90, label: 'PUNCAK' };
  return null;
}

export function garisTujuanKontrak(kontrakId, tinggi) {
  if (kontrakId === 'menara') return { y: 300, label: 'GARIS MENARA' };
  if (kontrakId === 'angkat') return { y: 330, label: 'GARIS SELAMAT' };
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
      if (titikDiZona(pusat.x, pusat.y, zona)) return { menang: true, pesan: 'MUATAN TIBA!', skor: 1000 };
    }
  }
  if (kontrakId === 'menara') {
    for (const benda of dunia.benda) {
      if (benda.jenis === 'muatan') continue;
      for (const p of benda.partikel) {
        if (p.y < garis.y) {
          keadaan.tahanMenara = (keadaan.tahanMenara || 0) + 1;
          if (keadaan.tahanMenara >= 120) return { menang: true, pesan: 'MENARA BERDIRI!', skor: 1200 };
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
    if (tertinggi > tinggi - 190) return { menang: true, pesan: 'TARGET RUNTUH!', skor: 900 };
  }
  if (kontrakId === 'tanjakan') {
    for (const benda of dunia.benda) {
      if (benda.jenis !== 'roda') continue;
      const pusat = pusatBenda(benda);
      if (titikDiZona(pusat.x, pusat.y, zona)) return { menang: true, pesan: 'SAMPAI PUNCAK!', skor: 1100 };
    }
  }
  if (kontrakId === 'angkat') {
    for (const benda of dunia.benda) {
      if (!benda.muatan) continue;
      const pusat = pusatBenda(benda);
      if (pusat.y < garis.y) return { menang: true, pesan: 'PENYELAMATAN BERHASIL!', skor: 1300 };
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
