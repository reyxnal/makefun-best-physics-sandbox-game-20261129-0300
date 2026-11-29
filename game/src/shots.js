// shots.js — pose screenshot deterministik RANGKAI lewat jalur spawn gameplay yang sama.

import { spawnBagian, sambungkanDuaBenda } from './parts.js';
import { jalankanLangkahFisika, pusatBenda, buatConstraint, tambahConstraintKeDunia } from './physics.js';
import { siapkanMedanKontrak } from './contracts.js';
import { semprotkanDebu, semprotkanPercik, tampilkanTeksGaya, tampilkanBanner } from './render.js';

export function buatRngDeterministik(seed) {
  let keadaan = (seed * 2654435761) >>> 0 || 1;
  return function acakBerikutnya() {
    keadaan ^= keadaan << 13;
    keadaan ^= keadaan >>> 17;
    keadaan ^= keadaan << 5;
    keadaan >>>= 0;
    return keadaan / 4294967296;
  };
}

function sambungRigidDuaBenda(dunia, bendaA, bendaB) {
  const pasangan = [];
  for (const pa of bendaA.partikel) {
    for (const pb of bendaB.partikel) {
      pasangan.push({ pa, pb, jarak: Math.hypot(pb.x - pa.x, pb.y - pa.y) });
    }
  }
  pasangan.sort((a, b) => a.jarak - b.jarak);
  const terpakaiA = new Set();
  const terpakaiB = new Set();
  const terpilih = [];
  for (const p of pasangan) {
    if (terpilih.length >= 2) break;
    if (terpakaiA.has(p.pa) || terpakaiB.has(p.pb)) continue;
    terpakaiA.add(p.pa);
    terpakaiB.add(p.pb);
    terpilih.push(p);
  }
  const tambahLas = (pa, pb) => {
    const c = buatConstraint(pa, pb, 'las', { ambangPatah: 0.9 });
    c.sambunganPemain = true;
    tambahConstraintKeDunia(dunia, c);
  };
  for (const p of terpilih) tambahLas(p.pa, p.pb);
  if (terpilih.length === 2) {
    tambahLas(terpilih[0].pa, terpilih[1].pb);
    tambahLas(terpilih[1].pa, terpilih[0].pb);
  }
}

function bangunJembatanBaja(dunia) {
  const dasar = 730;
  const papan1 = spawnBagian(dunia, 'papan', 470, dasar - 8, 0, 'baja');
  const papan2 = spawnBagian(dunia, 'papan', 590, dasar - 8, 0, 'baja');
  const papan3 = spawnBagian(dunia, 'papan', 710, dasar - 8, 0, 'baja');
  sambungRigidDuaBenda(dunia, papan1, papan2);
  sambungRigidDuaBenda(dunia, papan2, papan3);
  const penopangKiri = spawnBagian(dunia, 'peti', 530, dasar + 24, 0, 'kayu');
  const penopangKanan = spawnBagian(dunia, 'peti', 650, dasar + 24, 0, 'kayu');
  sambungRigidDuaBenda(dunia, papan1, penopangKiri);
  sambungRigidDuaBenda(dunia, papan2, penopangKiri);
  sambungRigidDuaBenda(dunia, papan2, penopangKanan);
  sambungRigidDuaBenda(dunia, papan3, penopangKanan);
  return [papan1, papan2, papan3];
}

function beriKecepatanBenda(benda, vx, vy) {
  for (const p of benda.partikel) {
    p.px = p.x - vx;
    p.py = p.y - vy;
  }
}

function bangunKendaraanRoket(dunia, x, y) {
  const rangka = spawnBagian(dunia, 'papan', x, y, 0, 'baja');
  const rodaKiri = spawnBagian(dunia, 'roda', x - 38, y + 26, 0, 'kayu');
  const rodaKanan = spawnBagian(dunia, 'roda', x + 38, y + 26, 0, 'kayu');
  const roket = spawnBagian(dunia, 'roket', x - 62, y - 6, 0, 'baja');
  const peti = spawnBagian(dunia, 'peti', x + 10, y - 28, 0, 'kayu');
  sambungkanDuaBenda(dunia, rangka, rodaKiri, 'las');
  sambungkanDuaBenda(dunia, rangka, rodaKanan, 'las');
  sambungkanDuaBenda(dunia, rangka, roket, 'las');
  sambungkanDuaBenda(dunia, rangka, peti, 'las');
  return { rangka, rodaKiri, rodaKanan, roket, peti };
}

function jalankanLangkahShot(keadaan, jumlah) {
  for (let i = 0; i < jumlah; i++) {
    jalankanLangkahFisika(keadaan.dunia, 1 / 60, 1280, 800);
    keadaan.langkahJalan++;
  }
}

export function siapkanShotCover(keadaan) {
  keadaan.kontrakId = 'jembatan';
  keadaan.mode = 'jalan';
  keadaan.layarJudul = false;
  siapkanMedanKontrak(keadaan.dunia, 'jembatan', 1280, 800);
  bangunJembatanBaja(keadaan.dunia);
  const kendaraan = bangunKendaraanRoket(keadaan.dunia, 590, 470);
  const muatan = keadaan.dunia.benda.find((b) => b.muatan);
  if (muatan) {
    for (const p of muatan.partikel) { p.x += 440; p.px = p.x; p.y -= 150; p.py = p.y; }
    sambungkanDuaBenda(keadaan.dunia, kendaraan.peti, muatan, 'tali');
  }
  const balon = spawnBagian(keadaan.dunia, 'balon', 830, 360, 0, 'kayu');
  sambungkanDuaBenda(keadaan.dunia, kendaraan.rangka, balon, 'tali');
  for (const benda of [kendaraan.rangka, kendaraan.rodaKiri, kendaraan.rodaKanan, kendaraan.roket, kendaraan.peti]) {
    beriKecepatanBenda(benda, 7, -4);
  }
  if (muatan) beriKecepatanBenda(muatan, 7, -4);
  beriKecepatanBenda(balon, 5, -3);
  jalankanLangkahShot(keadaan, 8);
  keadaan.skor = 850;
  tampilkanBanner(keadaan.efek, 'JEMBATAN JURANG', 'Kendaraan roket menyeberang — antar muatan ke zona hijau!');
  tampilkanTeksGaya(keadaan.efek, 'TERBANG!', 640, 430, '#ffd23e');
  semprotkanPercik(keadaan.efek, 500, 560, 14, buatRngDeterministik(7));
}

export function siapkanShotCollapse(keadaan) {
  keadaan.kontrakId = 'runtuh';
  keadaan.mode = 'jalan';
  keadaan.layarJudul = false;
  siapkanMedanKontrak(keadaan.dunia, 'runtuh', 1280, 800);
  const bom = spawnBagian(keadaan.dunia, 'bom', 800, 690, 0, 'baja');
  bom.sumbu = 999;
  const petiJatuh = spawnBagian(keadaan.dunia, 'peti', 845, 330, 0.4, 'kaca');
  spawnBagian(keadaan.dunia, 'papan', 770, 450, 0.5, 'kayu');
  jalankanLangkahShot(keadaan, 20);
  const pusat = pusatBenda(petiJatuh);
  semprotkanDebu(keadaan.efek, 880, 700, 44, buatRngDeterministik(11));
  semprotkanDebu(keadaan.efek, 830, 640, 20, buatRngDeterministik(23));
  semprotkanPercik(keadaan.efek, pusat.x, pusat.y, 18, buatRngDeterministik(13));
  tampilkanTeksGaya(keadaan.efek, 'PATAH!', 880, 470, '#ff6b6b');
  tampilkanTeksGaya(keadaan.efek, 'RUNTUH!', 760, 560, '#ffd23e');
  keadaan.efek.guncang = 7;
  keadaan.skor = 420;
}

export function siapkanShotBuild(keadaan) {
  keadaan.kontrakId = 'antar';
  keadaan.mode = 'bangun';
  keadaan.layarJudul = false;
  siapkanMedanKontrak(keadaan.dunia, 'antar', 1280, 800);
  const rangka = spawnBagian(keadaan.dunia, 'papan', 420, 640, 0, 'kayu');
  const roda = spawnBagian(keadaan.dunia, 'roda', 382, 666, 0, 'kayu');
  sambungkanDuaBenda(keadaan.dunia, rangka, roda, 'las');
  spawnBagian(keadaan.dunia, 'peti', 420, 610, 0, 'kayu');
  spawnBagian(keadaan.dunia, 'papan', 700, 660, -0.25, 'baja');
  keadaan.bangun.alatAktif = 'roda';
  keadaan.bangun.materialAktif = 'baja';
  keadaan.bangun.mouseX = 458;
  keadaan.bangun.mouseY = 666;
  keadaan.bangun.mouseDiDalam = true;
  keadaan.bangun.sudutGhost = 0;
  keadaan.skor = 0;
}

export function siapkanShotResult(keadaan) {
  keadaan.kontrakId = 'antar';
  keadaan.mode = 'jalan';
  keadaan.layarJudul = false;
  siapkanMedanKontrak(keadaan.dunia, 'antar', 1280, 800);
  bangunKendaraanRoket(keadaan.dunia, 900, 640);
  const muatan = keadaan.dunia.benda.find((b) => b.muatan);
  if (muatan) {
    for (const p of muatan.partikel) { p.x = 1030 + (p.x - 140); p.px = p.x; p.y -= 6; p.py = p.y; }
  }
  jalankanLangkahShot(keadaan, 30);
  keadaan.skor = 1750;
  keadaan.menang = true;
  tampilkanBanner(keadaan.efek, 'MUATAN TIBA!', 'Kontrak selesai · Skor 1750 · Tekan C untuk kontrak berikut');
  tampilkanTeksGaya(keadaan.efek, 'MUATAN TIBA!', 1030, 560, '#7dff9a');
  semprotkanPercik(keadaan.efek, 1030, 650, 22, buatRngDeterministik(17));
  semprotkanDebu(keadaan.efek, 900, 700, 12, buatRngDeterministik(19));
}

export function siapkanShotDariQuery(keadaan, namaShot) {
  if (namaShot === 'cover') siapkanShotCover(keadaan);
  else if (namaShot === 'collapse') siapkanShotCollapse(keadaan);
  else if (namaShot === 'build') siapkanShotBuild(keadaan);
  else if (namaShot === 'result') siapkanShotResult(keadaan);
  else return false;
  return true;
}
