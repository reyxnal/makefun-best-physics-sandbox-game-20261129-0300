// shots.js — pose screenshot deterministik RANGKAI lewat jalur spawn gameplay yang sama.
// Setiap shot memasang kamera dekat (keadaan.kameraShot) supaya aksi mengisi frame,
// lalu membangun scene padat hanya dari spawnBagian + sambungan + langkah fisika tetap.

import { spawnBagian, sambungkanDuaBenda } from './parts.js';
import { jalankanLangkahFisika, pusatBenda, buatConstraint, tambahConstraintKeDunia, ledakkanDiTitik } from './physics.js';
import { siapkanMedanKontrak, rincianSkorKontrak } from './contracts.js';
import { semprotkanDebu, semprotkanPercik, semprotkanKonfeti, tampilkanTeksGaya, tampilkanBanner } from './render.js';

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

function lasDuaPartikel(dunia, pa, pb) {
  const c = buatConstraint(pa, pb, 'las', { ambangPatah: 0.9 });
  c.sambunganPemain = true;
  tambahConstraintKeDunia(dunia, c);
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
  for (const p of terpilih) lasDuaPartikel(dunia, p.pa, p.pb);
  if (terpilih.length === 2) {
    lasDuaPartikel(dunia, terpilih[0].pa, terpilih[1].pb);
    lasDuaPartikel(dunia, terpilih[1].pa, terpilih[0].pb);
  }
}

function beriKecepatanBenda(benda, vx, vy) {
  for (const p of benda.partikel) {
    p.px = p.x - vx;
    p.py = p.y - vy;
  }
}

function jalankanLangkahShot(keadaan, jumlah) {
  for (let i = 0; i < jumlah; i++) {
    jalankanLangkahFisika(keadaan.dunia, 1 / 60, 1280, 800);
    keadaan.langkahJalan++;
  }
}

function pindahkanMuatanKe(keadaan, x, y) {
  const muatan = keadaan.dunia.benda.find((b) => b.muatan);
  if (!muatan) return null;
  const pusat = pusatBenda(muatan);
  const dx = x - pusat.x;
  const dy = y - pusat.y;
  for (const p of muatan.partikel) {
    p.x += dx; p.px = p.x;
    p.y += dy; p.py = p.y;
  }
  return muatan;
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

function bangunKendaraanBesar(dunia, x, y) {
  const rangkaKiri = spawnBagian(dunia, 'papan', x - 59, y, 0, 'baja');
  const rangkaKanan = spawnBagian(dunia, 'papan', x + 59, y, 0, 'baja');
  sambungRigidDuaBenda(dunia, rangkaKiri, rangkaKanan);
  const rodaKiri = spawnBagian(dunia, 'roda', x - 79, y + 26, 0, 'kayu');
  const rodaTengah = spawnBagian(dunia, 'roda', x, y + 26, 0, 'kayu');
  const rodaKanan = spawnBagian(dunia, 'roda', x + 81, y + 26, 0, 'kayu');
  sambungkanDuaBenda(dunia, rangkaKiri, rodaKiri, 'las');
  sambungkanDuaBenda(dunia, rangkaKiri, rodaTengah, 'las');
  sambungkanDuaBenda(dunia, rangkaKanan, rodaKanan, 'las');
  const roketBawah = spawnBagian(dunia, 'roket', x - 140, y - 6, 0, 'baja');
  const roketAtas = spawnBagian(dunia, 'roket', x - 140, y - 30, 0, 'baja');
  sambungRigidDuaBenda(dunia, rangkaKiri, roketBawah);
  sambungRigidDuaBenda(dunia, roketBawah, roketAtas);
  sambungRigidDuaBenda(dunia, rangkaKiri, roketAtas);
  const peti = spawnBagian(dunia, 'peti', x - 39, y - 30, 0, 'kayu');
  sambungkanDuaBenda(dunia, rangkaKiri, peti, 'las');
  return { rangkaKiri, rangkaKanan, rodaKiri, rodaTengah, rodaKanan, roketBawah, roketAtas, peti };
}

function daftarBendaKendaraan(kendaraan) {
  return [
    kendaraan.rangkaKiri, kendaraan.rangkaKanan,
    kendaraan.rodaKiri, kendaraan.rodaTengah, kendaraan.rodaKanan,
    kendaraan.roketBawah, kendaraan.roketAtas, kendaraan.peti,
  ];
}

function bangunDerekTali(dunia, menaraAtas, atapMenara) {
  const tiang = spawnBagian(dunia, 'papan', 455, 612, Math.PI / 2, 'baja');
  const jib = spawnBagian(dunia, 'papan', 472, 545, -0.06, 'baja');
  const penyangga = spawnBagian(dunia, 'papan', 455, 578, 0.72, 'baja');
  sambungRigidDuaBenda(dunia, menaraAtas, tiang);
  sambungRigidDuaBenda(dunia, atapMenara, tiang);
  sambungRigidDuaBenda(dunia, tiang, jib);
  sambungRigidDuaBenda(dunia, penyangga, jib);
  const beban = spawnBagian(dunia, 'peti', 500, 625, 0.08, 'kayu');
  sambungkanDuaBenda(dunia, jib, beban, 'tali');
  return { tiang, jib, penyangga, beban };
}

export function siapkanShotCover(keadaan) {
  keadaan.kontrakId = 'jembatan';
  keadaan.mode = 'jalan';
  keadaan.layarJudul = false;
  keadaan.kameraShot = { skala: 1.35, pusatX: 725, pusatY: 560, x: 720, y: 470 };
  siapkanMedanKontrak(keadaan.dunia, 'jembatan', 1280, 800);
  bangunJembatanBaja(keadaan.dunia);

  const menara1 = spawnBagian(keadaan.dunia, 'peti', 400, 708, 0, 'kayu');
  const menara2 = spawnBagian(keadaan.dunia, 'peti', 400, 664, 0, 'kayu');
  const menara3 = spawnBagian(keadaan.dunia, 'peti', 400, 620, 0, 'kayu');
  const atapMenara = spawnBagian(keadaan.dunia, 'papan', 400, 590, 0, 'baja');
  const kacaMenara = spawnBagian(keadaan.dunia, 'peti', 400, 560, 0, 'kaca');
  sambungRigidDuaBenda(keadaan.dunia, menara1, menara2);
  sambungRigidDuaBenda(keadaan.dunia, menara2, menara3);
  sambungRigidDuaBenda(keadaan.dunia, menara3, atapMenara);
  sambungRigidDuaBenda(keadaan.dunia, atapMenara, kacaMenara);
  bangunDerekTali(keadaan.dunia, menara3, atapMenara);

  const rangkaSeberang = spawnBagian(keadaan.dunia, 'papan', 590, 668, 0, 'kayu');
  const rodaSeberangKiri = spawnBagian(keadaan.dunia, 'roda', 552, 694, 0, 'kayu');
  const rodaSeberangKanan = spawnBagian(keadaan.dunia, 'roda', 628, 694, 0, 'kayu');
  const petiSeberang = spawnBagian(keadaan.dunia, 'peti', 590, 638, 0, 'kayu');
  const roketSeberang = spawnBagian(keadaan.dunia, 'roket', 520, 662, 0, 'baja');
  sambungkanDuaBenda(keadaan.dunia, rangkaSeberang, rodaSeberangKiri, 'las');
  sambungkanDuaBenda(keadaan.dunia, rangkaSeberang, rodaSeberangKanan, 'las');
  sambungkanDuaBenda(keadaan.dunia, rangkaSeberang, petiSeberang, 'las');
  sambungkanDuaBenda(keadaan.dunia, rangkaSeberang, roketSeberang, 'las');

  const kendaraan = bangunKendaraanBesar(keadaan.dunia, 639, 430);
  const muatan = pindahkanMuatanKe(keadaan, 675, 403);
  if (muatan) sambungRigidDuaBenda(keadaan.dunia, kendaraan.rangkaKanan, muatan);
  const balon = spawnBagian(keadaan.dunia, 'balon', 795, 380, 0, 'kayu');
  sambungkanDuaBenda(keadaan.dunia, kendaraan.rangkaKanan, balon, 'tali');

  for (const benda of daftarBendaKendaraan(kendaraan)) beriKecepatanBenda(benda, 6, -2);
  if (muatan) beriKecepatanBenda(muatan, 6, -2);
  beriKecepatanBenda(balon, 4, -2);
  for (const benda of [rangkaSeberang, rodaSeberangKiri, rodaSeberangKanan, petiSeberang, roketSeberang]) {
    beriKecepatanBenda(benda, 2, 0);
  }
  jalankanLangkahShot(keadaan, 5);

  keadaan.skor = 850;
  tampilkanBanner(keadaan.efek, 'BRIDGE THE GORGE', 'Rocket truck, bridge crew and crane lift — deliver the payload!');
  tampilkanTeksGaya(keadaan.efek, 'FLYING!', 930, 455, '#ffd23e');
  semprotkanPercik(keadaan.efek, 480, 430, 18, buatRngDeterministik(7));
  semprotkanDebu(keadaan.efek, 615, 718, 4, buatRngDeterministik(9));
}

export function siapkanShotCollapse(keadaan) {
  keadaan.kontrakId = 'runtuh';
  keadaan.mode = 'jalan';
  keadaan.layarJudul = false;
  keadaan.kameraShot = { skala: 1.5, pusatX: 840, pusatY: 580, x: 700, y: 500 };
  siapkanMedanKontrak(keadaan.dunia, 'runtuh', 1280, 800);

  const kolomKiri = [];
  for (const y of [706, 660, 614, 568]) kolomKiri.push(spawnBagian(keadaan.dunia, 'peti', 815, y, 0, 'kayu'));
  const kolomKanan = [];
  for (const y of [706, 660, 614]) kolomKanan.push(spawnBagian(keadaan.dunia, 'peti', 945, y, 0, 'kayu'));
  spawnBagian(keadaan.dunia, 'peti', 945, 568, 0, 'kaca');
  sambungRigidDuaBenda(keadaan.dunia, kolomKiri[0], kolomKiri[1]);
  sambungRigidDuaBenda(keadaan.dunia, kolomKiri[1], kolomKiri[2]);
  sambungRigidDuaBenda(keadaan.dunia, kolomKanan[0], kolomKanan[1]);
  sambungRigidDuaBenda(keadaan.dunia, kolomKanan[1], kolomKanan[2]);
  const petiMenaraTengah = keadaan.dunia.benda
    .filter((b) => b.jenis === 'peti' && Math.abs(pusatBenda(b).x - 880) < 4)
    .sort((a, b) => pusatBenda(b).y - pusatBenda(a).y);
  for (let i = 0; i + 1 < Math.min(3, petiMenaraTengah.length); i++) {
    sambungRigidDuaBenda(keadaan.dunia, petiMenaraTengah[i], petiMenaraTengah[i + 1]);
  }
  spawnBagian(keadaan.dunia, 'papan', 790, 600, 0.6, 'kayu');
  spawnBagian(keadaan.dunia, 'papan', 970, 580, -0.5, 'baja');
  const bom = spawnBagian(keadaan.dunia, 'bom', 848, 713, 0, 'baja');
  bom.sumbu = 999;

  spawnBagian(keadaan.dunia, 'peti', 800, 708, 0.3, 'kayu');
  spawnBagian(keadaan.dunia, 'peti', 925, 708, -0.25, 'kayu');

  const kacaJatuh = spawnBagian(keadaan.dunia, 'peti', 700, 280, 0.4, 'kaca');
  const petiJatuh = spawnBagian(keadaan.dunia, 'peti', 640, 430, -0.3, 'kayu');
  const papanJatuh = spawnBagian(keadaan.dunia, 'papan', 560, 350, 0.4, 'kayu');
  const roketJatuh = spawnBagian(keadaan.dunia, 'roket', 500, 470, 0.15, 'baja');
  const petiKiri = spawnBagian(keadaan.dunia, 'peti', 600, 520, 0.2, 'kayu');
  const papanKiri = spawnBagian(keadaan.dunia, 'papan', 520, 560, -0.4, 'baja');
  beriKecepatanBenda(kacaJatuh, 5, 2);
  beriKecepatanBenda(petiJatuh, 4, 0);
  beriKecepatanBenda(papanJatuh, 6, 1);
  beriKecepatanBenda(roketJatuh, 7, 0);
  beriKecepatanBenda(petiKiri, 4, 1);
  beriKecepatanBenda(papanKiri, 5, 0);

  jalankanLangkahShot(keadaan, 6);
  ledakkanDiTitik(keadaan.dunia, 880, 700, 200, 20);
  jalankanLangkahShot(keadaan, 18);

  semprotkanDebu(keadaan.efek, 880, 700, 60, buatRngDeterministik(11));
  semprotkanDebu(keadaan.efek, 820, 620, 30, buatRngDeterministik(23));
  semprotkanPercik(keadaan.efek, 880, 560, 30, buatRngDeterministik(13));
  semprotkanPercik(keadaan.efek, 760, 640, 20, buatRngDeterministik(29));
  tampilkanTeksGaya(keadaan.efek, 'COLLAPSE!', 840, 340, '#ffd23e');
  tampilkanTeksGaya(keadaan.efek, 'SNAP!', 1010, 470, '#ff6b6b');
  keadaan.efek.guncang = 5;
  keadaan.skor = 420;
}

export function siapkanShotBuild(keadaan) {
  keadaan.kontrakId = 'antar';
  keadaan.mode = 'bangun';
  keadaan.layarJudul = false;
  keadaan.kameraShot = { skala: 1.35, pusatX: 720, pusatY: 615, x: 720, y: 535 };
  siapkanMedanKontrak(keadaan.dunia, 'antar', 1280, 800);

  spawnBagian(keadaan.dunia, 'peti', 395, 708, 0, 'kayu');
  spawnBagian(keadaan.dunia, 'peti', 395, 664, 0, 'kayu');
  spawnBagian(keadaan.dunia, 'peti', 395, 620, 0, 'kayu');
  spawnBagian(keadaan.dunia, 'papan', 395, 585, 0, 'baja');

  const rangkaKiri = spawnBagian(keadaan.dunia, 'papan', 540, 612, 0, 'baja');
  const rangkaKanan = spawnBagian(keadaan.dunia, 'papan', 658, 612, 0, 'baja');
  sambungRigidDuaBenda(keadaan.dunia, rangkaKiri, rangkaKanan);
  const rodaKiri = spawnBagian(keadaan.dunia, 'roda', 500, 638, 0, 'kayu');
  const rodaKanan = spawnBagian(keadaan.dunia, 'roda', 700, 638, 0, 'kayu');
  sambungkanDuaBenda(keadaan.dunia, rangkaKiri, rodaKiri, 'las');
  sambungkanDuaBenda(keadaan.dunia, rangkaKanan, rodaKanan, 'las');
  const roket = spawnBagian(keadaan.dunia, 'roket', 455, 606, 0, 'baja');
  sambungRigidDuaBenda(keadaan.dunia, rangkaKiri, roket);
  const peti = spawnBagian(keadaan.dunia, 'peti', 560, 582, 0, 'kayu');
  sambungkanDuaBenda(keadaan.dunia, rangkaKiri, peti, 'las');
  const muatan = pindahkanMuatanKe(keadaan, 640, 585);
  if (muatan) sambungkanDuaBenda(keadaan.dunia, rangkaKanan, muatan, 'las');
  const balon = spawnBagian(keadaan.dunia, 'balon', 730, 492, 0, 'kayu');
  sambungkanDuaBenda(keadaan.dunia, rangkaKanan, balon, 'tali');

  spawnBagian(keadaan.dunia, 'pegas', 800, 721, 0, 'baja');
  spawnBagian(keadaan.dunia, 'papan', 860, 700, -0.3, 'baja');
  spawnBagian(keadaan.dunia, 'bom', 945, 713, 0, 'baja');

  keadaan.bangun.alatAktif = 'tali';
  keadaan.bangun.materialAktif = 'baja';
  keadaan.bangun.bendaTerpilihSambung = muatan || peti;
  keadaan.bangun.mouseX = 730;
  keadaan.bangun.mouseY = 492;
  keadaan.bangun.mouseDiDalam = true;
  keadaan.bangun.sudutGhost = 0;
  keadaan.skor = 0;
}

export function siapkanShotResult(keadaan) {
  keadaan.kontrakId = 'antar';
  keadaan.mode = 'jalan';
  keadaan.layarJudul = false;
  keadaan.kameraShot = { skala: 1.6, pusatX: 1000, pusatY: 650, x: 832, y: 560 };
  siapkanMedanKontrak(keadaan.dunia, 'antar', 1280, 800);

  const kendaraan = bangunKendaraanBesar(keadaan.dunia, 1054, 684);
  const muatan = pindahkanMuatanKe(keadaan, 1080, 657);
  if (muatan) sambungRigidDuaBenda(keadaan.dunia, kendaraan.rangkaKanan, muatan);
  const balon = spawnBagian(keadaan.dunia, 'balon', 1160, 560, 0, 'kayu');
  sambungkanDuaBenda(keadaan.dunia, kendaraan.rangkaKanan, balon, 'tali');

  jalankanLangkahShot(keadaan, 5);

  keadaan.rincianSkorTerakhir = rincianSkorKontrak(keadaan, 1000);
  keadaan.skor = keadaan.rincianSkorTerakhir.total;
  keadaan.menang = true;
  tampilkanBanner(keadaan.efek, 'PAYLOAD DELIVERED!', `Contract complete · Score ${keadaan.skor} · Press C for the next contract`);
  tampilkanTeksGaya(keadaan.efek, 'PAYLOAD DELIVERED!', 1000, 520, '#7dff9a');
  semprotkanKonfeti(keadaan.efek, 1030, 635, 60, buatRngDeterministik(17));
  semprotkanKonfeti(keadaan.efek, 930, 610, 35, buatRngDeterministik(31));
  semprotkanPercik(keadaan.efek, 905, 615, 10, buatRngDeterministik(19));
  semprotkanDebu(keadaan.efek, 880, 728, 5, buatRngDeterministik(37));
}

export function siapkanShotDariQuery(keadaan, namaShot) {
  if (namaShot === 'cover') siapkanShotCover(keadaan);
  else if (namaShot === 'collapse') siapkanShotCollapse(keadaan);
  else if (namaShot === 'build') siapkanShotBuild(keadaan);
  else if (namaShot === 'result') siapkanShotResult(keadaan);
  else return false;
  return true;
}
