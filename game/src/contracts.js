// contracts.js — enam kontrak RANGKAI: medan, tujuan, deteksi menang, dan skor.

import { pusatBenda, sudutBenda } from './physics.js';
import { spawnPeti, spawnMuatan } from './parts.js';

export const ANGGARAN_BAGIAN_KONTRAK = 30;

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

function jepit01(nilai) {
  return Math.max(0, Math.min(1, nilai));
}

function muatanPertama(dunia) {
  return dunia.benda.find((benda) => benda.muatan) || null;
}

function jarakTitikKeZona(x, y, zona) {
  if (!zona) return 0;
  const dx = x < zona.x ? zona.x - x : x > zona.x + zona.w ? x - (zona.x + zona.w) : 0;
  const dy = y < zona.y ? zona.y - y : y > zona.y + zona.h ? y - (zona.y + zona.h) : 0;
  return Math.hypot(dx, dy);
}

function kecepatanTerbesarBenda(benda) {
  let terbesar = 0;
  for (const p of benda.partikel) {
    terbesar = Math.max(terbesar, Math.hypot(p.x - p.px, p.y - p.py));
  }
  return terbesar;
}

export function hitungPuingDanKerusakan(keadaan, tinggi) {
  const batasJatuh = tinggi - 190;
  const bendaTarget = keadaan.dunia.benda.filter((benda) => {
    if (benda.jenis !== 'peti') return false;
    return pusatBenda(benda).x > 700;
  });
  let rusak = 0;
  for (const benda of bendaTarget) {
    const pusat = pusatBenda(benda);
    const miring = Math.abs(sudutBenda(benda)) > 0.42;
    const patah = benda.constraint.some((c) => c.patah);
    if (pusat.y > batasJatuh || miring || patah) rusak++;
  }
  let puing = 0;
  for (const benda of keadaan.dunia.benda) {
    if (!benda.aktif) continue;
    const pusat = pusatBenda(benda);
    const bergerak = kecepatanTerbesarBenda(benda) > 2.1;
    const jatuh = (benda.jenis === 'peti' || benda.jenis === 'papan') && pusat.y > batasJatuh;
    if (bergerak || jatuh) puing++;
  }
  return {
    puing,
    kerusakanPersen: bendaTarget.length ? Math.round(rusak / bendaTarget.length * 100) : 0,
    targetRusak: rusak,
    targetTotal: bendaTarget.length,
  };
}

function barisBagian(keadaan) {
  const jumlah = keadaan.dunia.benda.length;
  return {
    teks: `Parts used ${jumlah}/${ANGGARAN_BAGIAN_KONTRAK}`,
    selesai: jumlah <= ANGGARAN_BAGIAN_KONTRAK,
    meter: jepit01(jumlah / ANGGARAN_BAGIAN_KONTRAK),
  };
}

function barisSambunganUtuh(keadaan) {
  const sambungan = keadaan.dunia.constraint.filter((c) => c.sambunganPemain);
  const utuh = sambungan.filter((c) => !c.patah).length;
  return {
    teks: `Links intact ${utuh}/${sambungan.length}`,
    selesai: sambungan.length > 0 && utuh === sambungan.length,
    meter: sambungan.length ? utuh / sambungan.length : 0,
  };
}

export function statusTujuanKontrak(keadaan, lebar, tinggi) {
  const { dunia, kontrakId } = keadaan;
  const zona = zonaTargetKontrak(kontrakId, lebar, tinggi);
  const garis = garisTujuanKontrak(kontrakId, tinggi);
  const baris = [];

  if (kontrakId === 'jembatan' || kontrakId === 'antar') {
    const muatan = muatanPertama(dunia);
    const pusat = muatan ? pusatBenda(muatan) : null;
    const diZona = pusat ? titikDiZona(pusat.x, pusat.y, zona) : false;
    const jarak = pusat ? jarakTitikKeZona(pusat.x, pusat.y, zona) : 0;
    baris.push({ teks: 'Payload in zone', selesai: diZona, meter: diZona ? 1 : jepit01(1 - jarak / 850) });
    baris.push({ teks: `Distance to target ${(jarak / 50).toFixed(1)} m`, selesai: diZona, meter: diZona ? 1 : jepit01(1 - jarak / 850) });
  } else if (kontrakId === 'menara') {
    let tertinggi = Infinity;
    for (const benda of dunia.benda) {
      if (benda.jenis === 'muatan') continue;
      for (const p of benda.partikel) tertinggi = Math.min(tertinggi, p.y);
    }
    const lewat = tertinggi < garis.y;
    const tahan = Math.min(2, (keadaan.tahanMenara || 0) / 60);
    baris.push({ teks: 'Build past the tower line', selesai: lewat, meter: jepit01((tinggi - 70 - tertinggi) / (tinggi - 70 - garis.y)) });
    baris.push({ teks: `Hold steady ${tahan.toFixed(1)}/2.0 s`, selesai: tahan >= 2, meter: tahan / 2 });
  } else if (kontrakId === 'runtuh') {
    const hasil = hitungPuingDanKerusakan(keadaan, tinggi);
    let tertinggi = Infinity;
    for (const benda of dunia.benda) {
      if (benda.jenis !== 'peti') continue;
      const pusat = pusatBenda(benda);
      if (pusat.x > 700) tertinggi = Math.min(tertinggi, pusat.y);
    }
    const roboh = tertinggi > tinggi - 190;
    baris.push({ teks: 'Target tower down', selesai: roboh, meter: hasil.kerusakanPersen / 100 });
    baris.push({ teks: `Debris ${hasil.puing} · Damage ${hasil.kerusakanPersen}%`, selesai: hasil.kerusakanPersen >= 80, meter: hasil.kerusakanPersen / 100 });
  } else if (kontrakId === 'tanjakan') {
    let jarakTerdekat = Infinity;
    let diZona = false;
    for (const benda of dunia.benda) {
      if (benda.jenis !== 'roda') continue;
      const pusat = pusatBenda(benda);
      diZona = diZona || titikDiZona(pusat.x, pusat.y, zona);
      jarakTerdekat = Math.min(jarakTerdekat, jarakTitikKeZona(pusat.x, pusat.y, zona));
    }
    if (!Number.isFinite(jarakTerdekat)) jarakTerdekat = 850;
    baris.push({ teks: 'Wheel on the summit', selesai: diZona, meter: diZona ? 1 : jepit01(1 - jarakTerdekat / 850) });
    baris.push({ teks: `Summit distance ${(jarakTerdekat / 50).toFixed(1)} m`, selesai: diZona, meter: diZona ? 1 : jepit01(1 - jarakTerdekat / 850) });
  } else if (kontrakId === 'angkat') {
    const muatan = muatanPertama(dunia);
    const pusat = muatan ? pusatBenda(muatan) : null;
    const lewat = pusat ? pusat.y < garis.y : false;
    const meter = pusat ? jepit01((tinggi - 70 - pusat.y) / (tinggi - 70 - garis.y)) : 0;
    baris.push({ teks: 'Payload past rescue line', selesai: lewat, meter });
    baris.push({ teks: `Lift height ${Math.round(meter * 100)}%`, selesai: lewat, meter });
  } else {
    baris.push({ teks: 'Free build — experiment', selesai: true, meter: 1 });
  }

  baris.push(barisBagian(keadaan));
  baris.push(barisSambunganUtuh(keadaan));
  return baris;
}

export function rincianSkorKontrak(keadaan, skorDasar) {
  const jumlahBenda = keadaan.dunia.benda.length;
  const bonusHematBagian = Math.max(0, (ANGGARAN_BAGIAN_KONTRAK - jumlahBenda) * 14);
  const bonusWaktu = Math.max(0, 400 - Math.floor((keadaan.langkahJalan || 0) / 6));
  const jumlahPatah = keadaan.dunia.constraint.filter((c) => c.patah).length;
  const bonusUtuh = Math.max(0, 250 - jumlahPatah * 20);
  const total = skorDasar + bonusWaktu + bonusHematBagian + bonusUtuh;
  return {
    dasar: skorDasar,
    bonusWaktu,
    bonusHematBagian,
    bonusUtuh,
    jumlahPatah,
    total,
  };
}

export function hitungSkorKontrak(keadaan, skorDasar) {
  return rincianSkorKontrak(keadaan, skorDasar).total;
}
