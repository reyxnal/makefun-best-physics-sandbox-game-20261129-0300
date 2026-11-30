// main.js — titik masuk RANGKAI: keadaan game, input, loop, dan aturan main.

import { buatDuniaFisika, jalankanLangkahFisika, pusatBenda, sudutBenda, ledakkanDiTitik, beriImpulsKePartikel } from './physics.js';
import { spawnBagian, sambungkanDuaBenda, hapusBendaDariDunia, bendaDiTitik, aturUlangNomorBenda, ALAT_SPAWN, ALAT_SAMBUNG } from './parts.js';
import { buatKeadaanBangun, posisiGhostTersnap, putarGhost, alatAdalahSambungan } from './build.js';
import { gambarSatuBingkai, buatEfekLayar, perbaruiEfek, semprotkanDebu, semprotkanPercik, tampilkanTeksGaya, tampilkanBanner, LEBAR_TOOLBAR, LEBAR_LAYAR, TINGGI_LAYAR } from './render.js';
import { DAFTAR_KONTRAK, siapkanMedanKontrak, periksaKemenanganKontrak, rincianSkorKontrak, kontrakDariId } from './contracts.js';
import { buatMesinAudio, mainkanGedebuk, mainkanLetup, mainkanPatahan, mainkanRoket, mainkanSukses, mainkanKlik } from './audio.js';
import { siapkanShotDariQuery } from './shots.js';

const kanvas = document.getElementById('layar');
const ctx = kanvas.getContext('2d');

const keadaan = {
  dunia: buatDuniaFisika(),
  bangun: buatKeadaanBangun(),
  efek: buatEfekLayar(),
  audio: buatMesinAudio(),
  mode: 'bangun',
  jeda: false,
  layarJudul: true,
  kontrakId: 'jembatan',
  skor: 0,
  rincianSkorTerakhir: null,
  langkahJalan: 0,
  menang: false,
  tahanMenara: 0,
  tombol: {},
  shotBeku: false,
};

function aturUlangArena(kontrakId) {
  keadaan.dunia = buatDuniaFisika();
  aturUlangNomorBenda();
  keadaan.efek = buatEfekLayar();
  keadaan.kontrakId = kontrakId;
  keadaan.mode = 'bangun';
  keadaan.jeda = false;
  keadaan.menang = false;
  keadaan.rincianSkorTerakhir = null;
  keadaan.langkahJalan = 0;
  keadaan.tahanMenara = 0;
  keadaan.bangun.bendaTerpilihSambung = null;
  siapkanMedanKontrak(keadaan.dunia, kontrakId, LEBAR_LAYAR, TINGGI_LAYAR);
  const kontrak = kontrakDariId(kontrakId);
  tampilkanBanner(keadaan.efek, kontrak.nama.toUpperCase(), kontrak.petunjuk);
}

function gantiKontrakBerikutnya() {
  const indeks = DAFTAR_KONTRAK.findIndex((k) => k.id === keadaan.kontrakId);
  const berikut = DAFTAR_KONTRAK[(indeks + 1) % DAFTAR_KONTRAK.length];
  aturUlangArena(berikut.id);
}

function gantiMaterialBerikutnya() {
  const urutan = ['kayu', 'baja', 'kaca'];
  const indeks = urutan.indexOf(keadaan.bangun.materialAktif);
  keadaan.bangun.materialAktif = urutan[(indeks + 1) % urutan.length];
}

function alihkanModeJalan() {
  if (keadaan.mode === 'bangun') {
    keadaan.mode = 'jalan';
    keadaan.jeda = false;
    tampilkanTeksGaya(keadaan.efek, 'RUN!', 720, 200, '#7dff9a');
  } else {
    keadaan.mode = 'bangun';
    tampilkanTeksGaya(keadaan.efek, 'BUILD', 720, 200, '#ffd23e');
  }
  mainkanKlik(keadaan.audio);
}

function tanganiKlikToolbar(x, y) {
  if (x >= LEBAR_TOOLBAR) return false;
  let barisY = 82;
  for (const alat of ALAT_SPAWN) {
    if (y >= barisY && y <= barisY + 34) {
      keadaan.bangun.alatAktif = alat.id;
      mainkanKlik(keadaan.audio);
      return true;
    }
    barisY += 40;
  }
  barisY += 14;
  for (const alat of ALAT_SAMBUNG) {
    if (y >= barisY && y <= barisY + 34) {
      keadaan.bangun.alatAktif = alat.id;
      keadaan.bangun.bendaTerpilihSambung = null;
      mainkanKlik(keadaan.audio);
      return true;
    }
    barisY += 40;
  }
  barisY += 14;
  if (y >= barisY && y <= barisY + 34) {
    gantiMaterialBerikutnya();
    mainkanKlik(keadaan.audio);
    return true;
  }
  return true;
}

function tanganiKlikArena(x, y) {
  if (keadaan.layarJudul) {
    keadaan.layarJudul = false;
    return;
  }
  if (keadaan.mode !== 'bangun') return;
  const alat = keadaan.bangun.alatAktif;
  if (alat === 'hapus') {
    const benda = bendaDiTitik(keadaan.dunia, x, y);
    if (benda) {
      const pusat = pusatBenda(benda);
      hapusBendaDariDunia(keadaan.dunia, benda);
      semprotkanDebu(keadaan.efek, pusat.x, pusat.y, 10);
      mainkanGedebuk(keadaan.audio);
    }
    return;
  }
  if (alatAdalahSambungan(alat)) {
    const benda = bendaDiTitik(keadaan.dunia, x, y);
    if (!benda) return;
    if (!keadaan.bangun.bendaTerpilihSambung) {
      keadaan.bangun.bendaTerpilihSambung = benda;
      const pusat = pusatBenda(benda);
      tampilkanTeksGaya(keadaan.efek, 'PICK ONE MORE', pusat.x, pusat.y - 40, '#ffffff');
    } else {
      const sambungan = sambungkanDuaBenda(keadaan.dunia, keadaan.bangun.bendaTerpilihSambung, benda, alat);
      if (sambungan) {
        tampilkanTeksGaya(keadaan.efek, 'LINKED!', x, y - 30, '#7dff9a');
        mainkanKlik(keadaan.audio);
      }
      keadaan.bangun.bendaTerpilihSambung = null;
    }
    return;
  }
  const posisi = posisiGhostTersnap(keadaan.bangun);
  const benda = spawnBagian(keadaan.dunia, alat, posisi.x, posisi.y, keadaan.bangun.sudutGhost, keadaan.bangun.materialAktif);
  if (benda) {
    semprotkanDebu(keadaan.efek, posisi.x, posisi.y + 12, 5);
    mainkanKlik(keadaan.audio);
  }
}

function terapkanGayaBagianAktif() {
  const arah = (keadaan.tombol['d'] ? 1 : 0) - (keadaan.tombol['a'] ? 1 : 0);
  for (const benda of keadaan.dunia.benda) {
    if (!benda.aktif) continue;
    if (benda.jenis === 'balon') {
      for (const p of benda.partikel) beriImpulsKePartikel(p, 0, -26);
    }
    if (benda.jenis === 'roket' && benda.bahanBakar > 0) {
      const sudut = sudutBenda(benda);
      const dorong = 14;
      for (const p of benda.partikel) beriImpulsKePartikel(p, Math.cos(sudut) * dorong, Math.sin(sudut) * dorong);
      benda.bahanBakar -= 0.35;
      mainkanRoket(keadaan.audio);
    }
    if (benda.jenis === 'roda') {
      benda.putaran = (benda.putaran || 0) + arah * 0.18;
      if (arah !== 0) {
        for (const p of benda.partikel) beriImpulsKePartikel(p, arah * 7, 0);
      }
    }
    if (benda.jenis === 'bom') {
      benda.sumbu--;
      if (benda.sumbu <= 0) {
        const pusat = pusatBenda(benda);
        ledakkanDiTitik(keadaan.dunia, pusat.x, pusat.y, 190, 320);
        hapusBendaDariDunia(keadaan.dunia, benda);
        semprotkanPercik(keadaan.efek, pusat.x, pusat.y, 30);
        semprotkanDebu(keadaan.efek, pusat.x, pusat.y, 18);
        tampilkanTeksGaya(keadaan.efek, 'BOOM!', pusat.x, pusat.y - 40, '#ff8c2e');
        keadaan.efek.guncang = 12;
        mainkanLetup(keadaan.audio);
      }
    }
    if (benda.jenis === 'pegas') {
      const pusatPegas = pusatBenda(benda);
      for (const lain of keadaan.dunia.benda) {
        if (lain === benda || !lain.aktif) continue;
        const pusatLain = pusatBenda(lain);
        if (Math.abs(pusatLain.x - pusatPegas.x) < 52 && pusatLain.y > pusatPegas.y - 46 && pusatLain.y < pusatPegas.y + 6) {
          for (const p of lain.partikel) beriImpulsKePartikel(p, 0, -190);
          tampilkanTeksGaya(keadaan.efek, 'LAUNCH!', pusatPegas.x, pusatPegas.y - 44, '#ffd23e');
          mainkanGedebuk(keadaan.audio);
        }
      }
    }
  }
}

function tanganiKejadianFisika() {
  for (const kejadian of keadaan.dunia.kejadian) {
    if (kejadian.jenis === 'patah') {
      semprotkanPercik(keadaan.efek, kejadian.x, kejadian.y, 10);
      tampilkanTeksGaya(keadaan.efek, 'SNAP!', kejadian.x, kejadian.y - 24, '#ff6b6b');
      keadaan.efek.guncang = Math.max(keadaan.efek.guncang, 4);
      mainkanPatahan(keadaan.audio);
    }
  }
}

function perbaruiSatuBingkai() {
  if (keadaan.mode === 'jalan' && !keadaan.jeda && !keadaan.layarJudul) {
    terapkanGayaBagianAktif();
    jalankanLangkahFisika(keadaan.dunia, 1 / 60, LEBAR_LAYAR, TINGGI_LAYAR);
    keadaan.langkahJalan++;
    tanganiKejadianFisika();
    if (!keadaan.menang) {
      const hasil = periksaKemenanganKontrak(keadaan, LEBAR_LAYAR, TINGGI_LAYAR);
      if (hasil && hasil.menang) {
        keadaan.menang = true;
        keadaan.rincianSkorTerakhir = rincianSkorKontrak(keadaan, hasil.skor);
        keadaan.skor += keadaan.rincianSkorTerakhir.total;
        tampilkanBanner(keadaan.efek, hasil.pesan, `Contract complete · Score ${keadaan.skor} · Press C for the next contract`);
        mainkanSukses(keadaan.audio);
      }
    }
  }
  perbaruiEfek(keadaan.efek);
  gambarSatuBingkai(ctx, keadaan);
}

function loopUtama() {
  if (!keadaan.shotBeku) perbaruiSatuBingkai();
  requestAnimationFrame(loopUtama);
}

function posisiMouseDariEvent(event) {
  const kotak = kanvas.getBoundingClientRect();
  return {
    x: (event.clientX - kotak.left) * LEBAR_LAYAR / kotak.width,
    y: (event.clientY - kotak.top) * TINGGI_LAYAR / kotak.height,
  };
}

kanvas.addEventListener('pointermove', (event) => {
  const posisi = posisiMouseDariEvent(event);
  keadaan.bangun.mouseX = posisi.x;
  keadaan.bangun.mouseY = posisi.y;
  keadaan.bangun.mouseDiDalam = true;
});

kanvas.addEventListener('pointerleave', () => {
  keadaan.bangun.mouseDiDalam = false;
});

kanvas.addEventListener('pointerdown', (event) => {
  const posisi = posisiMouseDariEvent(event);
  keadaan.bangun.mouseX = posisi.x;
  keadaan.bangun.mouseY = posisi.y;
  if (tanganiKlikToolbar(posisi.x, posisi.y)) return;
  tanganiKlikArena(posisi.x, posisi.y);
});

kanvas.addEventListener('wheel', (event) => {
  event.preventDefault();
  putarGhost(keadaan.bangun, event.deltaY > 0 ? 1 : -1);
}, { passive: false });

window.addEventListener('keydown', (event) => {
  const kunci = event.key.toLowerCase();
  keadaan.tombol[kunci] = true;
  if (kunci === 'enter') keadaan.layarJudul = false;
  if (kunci === ' ') { event.preventDefault(); if (!keadaan.layarJudul) alihkanModeJalan(); }
  if (kunci === 'r') putarGhost(keadaan.bangun, 1);
  if (kunci === 'm') gantiMaterialBerikutnya();
  if (kunci === 'c') gantiKontrakBerikutnya();
  if (kunci === 'b') { keadaan.mode = 'bangun'; keadaan.jeda = false; }
  if (kunci === 'p') keadaan.jeda = !keadaan.jeda;
  if (kunci === 'l') aturUlangArena(keadaan.kontrakId);
  for (const alat of ALAT_SPAWN) if (kunci === alat.tombol) keadaan.bangun.alatAktif = alat.id;
  for (const alat of ALAT_SAMBUNG) if (kunci === alat.tombol.toLowerCase()) keadaan.bangun.alatAktif = alat.id;
});

window.addEventListener('keyup', (event) => {
  keadaan.tombol[event.key.toLowerCase()] = false;
});

const parameter = new URLSearchParams(window.location.search);
const namaShot = parameter.get('shot');
if (namaShot && siapkanShotDariQuery(keadaan, namaShot)) {
  keadaan.shotBeku = true;
  keadaan.layarJudul = false;
  document.body.classList.add('mode-shot');
  gambarSatuBingkai(ctx, keadaan);
} else {
  aturUlangArena('jembatan');
}

loopUtama();
