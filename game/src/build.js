// build.js — alat bangun RANGKAI: snap grid, rotasi, ghost, dan penempatan presisi.

export const UKURAN_GRID = 10;

export function snapKeGrid(nilai) {
  return Math.round(nilai / UKURAN_GRID) * UKURAN_GRID;
}

export function buatKeadaanBangun() {
  return {
    alatAktif: 'papan',
    materialAktif: 'kayu',
    sudutGhost: 0,
    bendaTerpilihSambung: null,
    mouseX: 640,
    mouseY: 360,
    mouseDiDalam: false,
  };
}

export function posisiGhostTersnap(bangun) {
  return { x: snapKeGrid(bangun.mouseX), y: snapKeGrid(bangun.mouseY) };
}

export function putarGhost(bangun, langkah) {
  bangun.sudutGhost += langkah * (Math.PI / 12);
  const duaPi = Math.PI * 2;
  bangun.sudutGhost = ((bangun.sudutGhost % duaPi) + duaPi) % duaPi;
}

export function sudutGhostDalamDerajat(bangun) {
  return Math.round(bangun.sudutGhost * 180 / Math.PI);
}

export function alatAdalahSambungan(alatId) {
  return alatId === 'tali' || alatId === 'pegasSambung' || alatId === 'las' || alatId === 'hapus';
}

export function namaAlatAktif(bangun) {
  const nama = {
    papan: 'Plank', peti: 'Crate', roda: 'Wheel', roket: 'Rocket', balon: 'Balloon',
    bom: 'Bomb', pegas: 'Spring', muatan: 'Payload',
    tali: 'Rope', pegasSambung: 'Spring link', las: 'Weld', hapus: 'Delete',
  };
  return nama[bangun.alatAktif] || bangun.alatAktif;
}
