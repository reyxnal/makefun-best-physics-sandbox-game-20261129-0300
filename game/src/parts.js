// parts.js — katalog bagian RANGKAI: material, definisi alat, dan pabrik spawn benda.

import { buatPartikel, buatConstraint, tambahPartikelKeDunia, tambahConstraintKeDunia } from './physics.js';

export const MATERIAL = {
  kayu: { nama: 'Wood', warna: '#b5772e', warnaGelap: '#7c4a18', warnaTerang: '#d99a4a', ambangPatah: 0.30, massa: 1 },
  baja: { nama: 'Steel', warna: '#7d8aa0', warnaGelap: '#47536a', warnaTerang: '#b9c6da', ambangPatah: 0.62, massa: 2.2 },
  kaca: { nama: 'Glass', warna: '#9fd8e8', warnaGelap: '#4d93ad', warnaTerang: '#dff6ff', ambangPatah: 0.14, massa: 0.7 },
};

export const ALAT_SPAWN = [
  { id: 'papan', nama: 'Plank', tombol: '1' },
  { id: 'peti', nama: 'Crate', tombol: '2' },
  { id: 'roda', nama: 'Wheel', tombol: '3' },
  { id: 'roket', nama: 'Rocket', tombol: '4' },
  { id: 'balon', nama: 'Balloon', tombol: '5' },
  { id: 'bom', nama: 'Bomb', tombol: '6' },
  { id: 'pegas', nama: 'Spring', tombol: '7' },
  { id: 'muatan', nama: 'Payload', tombol: '8' },
];

export const ALAT_SAMBUNG = [
  { id: 'tali', nama: 'Rope', tombol: 'Q' },
  { id: 'pegasSambung', nama: 'Spring', tombol: 'W' },
  { id: 'las', nama: 'Weld', tombol: 'E' },
  { id: 'hapus', nama: 'Delete', tombol: 'X' },
];

let nomorBendaBerikutnya = 1;

export function aturUlangNomorBenda() {
  nomorBendaBerikutnya = 1;
}

function putarTitik(x, y, sudut) {
  const c = Math.cos(sudut);
  const s = Math.sin(sudut);
  return { x: x * c - y * s, y: x * s + y * c };
}

function buatBendaPersegi(dunia, jenis, x, y, lebar, tinggi, sudut, materialId) {
  const material = MATERIAL[materialId] || MATERIAL.kayu;
  const benda = {
    id: nomorBendaBerikutnya++,
    jenis,
    material: materialId,
    partikel: [],
    constraint: [],
    lebar, tinggi,
    sudutAwal: sudut,
    sudutReferensi: 0,
    aktif: true,
    sumbu: 0,
    bahanBakar: jenis === 'roket' ? 100 : 0,
  };
  const sudutLokal = [
    { x: -lebar / 2, y: -tinggi / 2 },
    { x: lebar / 2, y: -tinggi / 2 },
    { x: lebar / 2, y: tinggi / 2 },
    { x: -lebar / 2, y: tinggi / 2 },
  ];
  for (const lokal of sudutLokal) {
    const putar = putarTitik(lokal.x, lokal.y, sudut);
    const p = buatPartikel(x + putar.x, y + putar.y, material.massa);
    p.pemilik = benda;
    benda.partikel.push(tambahPartikelKeDunia(dunia, p));
  }
  benda.sudutReferensi = Math.atan2(benda.partikel[1].y - benda.partikel[0].y, benda.partikel[1].x - benda.partikel[0].x);
  const pasangan = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3]];
  for (const [i, j] of pasangan) {
    const c = buatConstraint(benda.partikel[i], benda.partikel[j], 'las', { ambangPatah: material.ambangPatah });
    benda.constraint.push(tambahConstraintKeDunia(dunia, c));
  }
  dunia.benda.push(benda);
  return benda;
}

function buatBendaLingkaran(dunia, jenis, x, y, radius, materialId) {
  const material = MATERIAL[materialId] || MATERIAL.kayu;
  const benda = {
    id: nomorBendaBerikutnya++,
    jenis,
    material: materialId,
    partikel: [],
    constraint: [],
    radius,
    lebar: radius * 2,
    tinggi: radius * 2,
    sudutAwal: 0,
    sudutReferensi: 0,
    aktif: true,
    sumbu: 0,
    bahanBakar: 0,
  };
  const p = buatPartikel(x, y, material.massa);
  p.pemilik = benda;
  benda.partikel.push(tambahPartikelKeDunia(dunia, p));
  dunia.benda.push(benda);
  return benda;
}

export function spawnPapan(dunia, x, y, sudut, materialId) {
  return buatBendaPersegi(dunia, 'papan', x, y, 120, 16, sudut, materialId);
}

export function spawnPeti(dunia, x, y, sudut, materialId) {
  return buatBendaPersegi(dunia, 'peti', x, y, 44, 44, sudut, materialId);
}

export function spawnRoda(dunia, x, y, sudut, materialId) {
  const benda = buatBendaLingkaran(dunia, 'roda', x, y, 20, materialId);
  benda.sudutAwal = sudut;
  return benda;
}

export function spawnRoket(dunia, x, y, sudut, materialId) {
  return buatBendaPersegi(dunia, 'roket', x, y, 54, 22, sudut, materialId);
}

export function spawnBalon(dunia, x, y, sudut, materialId) {
  return buatBendaLingkaran(dunia, 'balon', x, y, 22, materialId);
}

export function spawnBom(dunia, x, y, sudut, materialId) {
  const benda = buatBendaLingkaran(dunia, 'bom', x, y, 17, materialId);
  benda.sumbu = 150;
  return benda;
}

export function spawnPegasPad(dunia, x, y, sudut, materialId) {
  return buatBendaPersegi(dunia, 'pegas', x, y, 64, 18, sudut, materialId);
}

export function spawnMuatan(dunia, x, y, sudut, materialId) {
  const benda = buatBendaPersegi(dunia, 'muatan', x, y, 38, 38, sudut, 'baja');
  benda.muatan = true;
  return benda;
}

export function spawnBagian(dunia, alatId, x, y, sudut, materialId) {
  if (alatId === 'papan') return spawnPapan(dunia, x, y, sudut, materialId);
  if (alatId === 'peti') return spawnPeti(dunia, x, y, sudut, materialId);
  if (alatId === 'roda') return spawnRoda(dunia, x, y, sudut, materialId);
  if (alatId === 'roket') return spawnRoket(dunia, x, y, sudut, materialId);
  if (alatId === 'balon') return spawnBalon(dunia, x, y, sudut, materialId);
  if (alatId === 'bom') return spawnBom(dunia, x, y, sudut, materialId);
  if (alatId === 'pegas') return spawnPegasPad(dunia, x, y, sudut, materialId);
  if (alatId === 'muatan') return spawnMuatan(dunia, x, y, sudut, materialId);
  return null;
}

export function sambungkanDuaBenda(dunia, bendaA, bendaB, jenisSambungan) {
  if (!bendaA || !bendaB || bendaA === bendaB) return null;
  let terbaik = null;
  let jarakTerbaik = Infinity;
  for (const pa of bendaA.partikel) {
    for (const pb of bendaB.partikel) {
      const d = Math.hypot(pb.x - pa.x, pb.y - pa.y);
      if (d < jarakTerbaik) { jarakTerbaik = d; terbaik = { pa, pb }; }
    }
  }
  if (!terbaik) return null;
  const jenis = jenisSambungan === 'pegasSambung' ? 'pegas' : jenisSambungan;
  const c = buatConstraint(terbaik.pa, terbaik.pb, jenis);
  c.sambunganPemain = true;
  tambahConstraintKeDunia(dunia, c);
  return c;
}

export function hapusBendaDariDunia(dunia, benda) {
  benda.aktif = false;
  dunia.partikel = dunia.partikel.filter((p) => p.pemilik !== benda);
  dunia.constraint = dunia.constraint.filter((c) => c.a.pemilik !== benda && c.b.pemilik !== benda);
  dunia.benda = dunia.benda.filter((b) => b !== benda);
}

export function bendaDiTitik(dunia, x, y) {
  for (let i = dunia.benda.length - 1; i >= 0; i--) {
    const benda = dunia.benda[i];
    if (!benda.aktif) continue;
    for (const p of benda.partikel) {
      if (Math.hypot(p.x - x, p.y - y) < 42) return benda;
    }
  }
  return null;
}

export function ukuranGhostAlat(alatId) {
  if (alatId === 'papan') return { w: 120, h: 16, lingkaran: false };
  if (alatId === 'peti') return { w: 44, h: 44, lingkaran: false };
  if (alatId === 'roda') return { w: 40, h: 40, lingkaran: true };
  if (alatId === 'roket') return { w: 54, h: 22, lingkaran: false };
  if (alatId === 'balon') return { w: 44, h: 44, lingkaran: true };
  if (alatId === 'bom') return { w: 34, h: 34, lingkaran: true };
  if (alatId === 'pegas') return { w: 64, h: 18, lingkaran: false };
  if (alatId === 'muatan') return { w: 38, h: 38, lingkaran: false };
  return { w: 40, h: 40, lingkaran: false };
}
