// render.js — gambar RANGKAI: langit, medan, benda bertekstur, toolbar, HUD, dan efek.

import { MATERIAL, ALAT_SPAWN, ALAT_SAMBUNG, ukuranGhostAlat } from './parts.js';
import { pusatBenda, sudutBenda } from './physics.js';
import { zonaTargetKontrak, garisTujuanKontrak, kontrakDariId } from './contracts.js';
import { posisiGhostTersnap, namaAlatAktif, sudutGhostDalamDerajat } from './build.js';

export const LEBAR_LAYAR = 1280;
export const TINGGI_LAYAR = 800;
export const LEBAR_TOOLBAR = 176;
export const TINGGI_HUD = 64;

export function buatEfekLayar() {
  return { partikel: [], teks: [], guncang: 0, banner: null, bannerSisa: 0 };
}

export function semprotkanDebu(efek, x, y, jumlah, rng) {
  const acak = rng || Math.random;
  for (let i = 0; i < jumlah; i++) {
    efek.partikel.push({
      x, y,
      vx: (acak() - 0.5) * 160, vy: -acak() * 120 - 20,
      sisa: 40 + acak() * 30, maks: 70,
      ukuran: 3 + acak() * 6, warna: '#cbb98a', jenis: 'debu',
    });
  }
}

export function semprotkanPercik(efek, x, y, jumlah, rng) {
  const acak = rng || Math.random;
  for (let i = 0; i < jumlah; i++) {
    efek.partikel.push({
      x, y,
      vx: (acak() - 0.5) * 380, vy: -acak() * 320,
      sisa: 18 + acak() * 20, maks: 38,
      ukuran: 2 + acak() * 3, warna: acak() > 0.5 ? '#ffd23e' : '#ff8c2e', jenis: 'percik',
    });
  }
}

export function tampilkanTeksGaya(efek, teks, x, y, warna = '#ffffff') {
  efek.teks.push({ teks, x, y, warna, sisa: 110 });
}

export function tampilkanBanner(efek, judul, sub) {
  efek.banner = { judul, sub };
  efek.bannerSisa = 260;
}

export function perbaruiEfek(efek) {
  for (const p of efek.partikel) {
    p.x += p.vx / 60;
    p.y += p.vy / 60;
    p.vy += (p.jenis === 'debu' ? 60 : 500) / 60;
    p.sisa--;
  }
  efek.partikel = efek.partikel.filter((p) => p.sisa > 0);
  for (const t of efek.teks) { t.y -= 0.5; t.sisa--; }
  efek.teks = efek.teks.filter((t) => t.sisa > 0);
  if (efek.guncang > 0) efek.guncang *= 0.88;
  if (efek.bannerSisa > 0) efek.bannerSisa--;
}

function gambarLangit(ctx) {
  const gradien = ctx.createLinearGradient(0, 0, 0, TINGGI_LAYAR);
  gradien.addColorStop(0, '#6fb3f2');
  gradien.addColorStop(0.55, '#a8d4f5');
  gradien.addColorStop(1, '#dff2ff');
  ctx.fillStyle = gradien;
  ctx.fillRect(0, 0, LEBAR_LAYAR, TINGGI_LAYAR);
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath();
  ctx.arc(1150, 110, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (const [x, y, s] of [[320, 110, 1], [620, 80, 0.8], [900, 140, 1.1], [480, 170, 0.6]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, 58 * s, 20 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 34 * s, y + 4, 42 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#7fae6e';
  ctx.beginPath();
  ctx.moveTo(0, 640);
  ctx.quadraticCurveTo(300, 540, 640, 620);
  ctx.quadraticCurveTo(980, 540, 1280, 630);
  ctx.lineTo(1280, 800);
  ctx.lineTo(0, 800);
  ctx.fill();
}

function gambarPlatform(ctx, dunia) {
  for (const pl of dunia.platform) {
    if (pl.jenis === 'jurang') {
      ctx.fillStyle = '#3a2c1c';
      ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
      ctx.fillStyle = '#241a10';
      for (let x = pl.x + 14; x < pl.x + pl.w; x += 46) {
        ctx.beginPath();
        ctx.moveTo(x, pl.y);
        ctx.lineTo(x + 12, pl.y + pl.h);
        ctx.lineTo(x + 24, pl.y);
        ctx.fill();
      }
      continue;
    }
    ctx.fillStyle = '#6d4c2f';
    ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
    ctx.fillStyle = '#58a34c';
    ctx.fillRect(pl.x, pl.y, pl.w, 14);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let x = pl.x + 18; x < pl.x + pl.w - 10; x += 52) ctx.fillRect(x, pl.y + 26, 22, 6);
    ctx.strokeStyle = '#3f2c18';
    ctx.lineWidth = 3;
    ctx.strokeRect(pl.x, pl.y, pl.w, pl.h);
  }
}

function gambarZonaDanGaris(ctx, keadaan) {
  const zona = zonaTargetKontrak(keadaan.kontrakId, LEBAR_LAYAR, TINGGI_LAYAR);
  if (zona) {
    ctx.fillStyle = 'rgba(46, 204, 113, 0.28)';
    ctx.fillRect(zona.x, zona.y, zona.w, zona.h);
    ctx.strokeStyle = '#1e9e57';
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 8]);
    ctx.strokeRect(zona.x, zona.y, zona.w, zona.h);
    ctx.setLineDash([]);
    ctx.fillStyle = '#0c5c30';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(zona.label, zona.x + zona.w / 2, zona.y + 28);
  }
  const garis = garisTujuanKontrak(keadaan.kontrakId, TINGGI_LAYAR);
  if (garis) {
    ctx.strokeStyle = '#f5b301';
    ctx.lineWidth = 4;
    ctx.setLineDash([18, 10]);
    ctx.beginPath();
    ctx.moveTo(LEBAR_TOOLBAR + 8, garis.y);
    ctx.lineTo(LEBAR_LAYAR - 8, garis.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#7a5800';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(garis.label, LEBAR_TOOLBAR + 16, garis.y - 10);
  }
}

function gambarTeksturKayu(ctx, w, h) {
  ctx.strokeStyle = 'rgba(90,50,10,0.45)';
  ctx.lineWidth = 2;
  for (let y = -h / 2 + 5; y < h / 2; y += 6) {
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 3, y);
    ctx.lineTo(w / 2 - 3, y + 1);
    ctx.stroke();
  }
}

function gambarTeksturBaja(ctx, w, h) {
  ctx.fillStyle = 'rgba(20,28,44,0.55)';
  const titik = [[-w / 2 + 7, -h / 2 + 7], [w / 2 - 7, -h / 2 + 7], [w / 2 - 7, h / 2 - 7], [-w / 2 + 7, h / 2 - 7]];
  for (const [x, y] of titik) {
    ctx.beginPath();
    ctx.arc(x, y, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 3, -h / 2 + 3);
  ctx.lineTo(w / 2 - 3, -h / 2 + 3);
  ctx.stroke();
}

function gambarTeksturKaca(ctx, w, h) {
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 6, h / 2 - 6);
  ctx.lineTo(-w / 6, -h / 2 + 6);
  ctx.moveTo(-w / 6, h / 2 - 6);
  ctx.lineTo(w / 4, -h / 2 + 6);
  ctx.stroke();
}

function gambarSatuBenda(ctx, benda, keadaan) {
  const pusat = pusatBenda(benda);
  const sudut = sudutBenda(benda) + (benda.sudutAwal || 0) * 0;
  const material = MATERIAL[benda.material] || MATERIAL.kayu;
  ctx.save();
  ctx.translate(pusat.x, pusat.y);
  if (benda.jenis === 'roda' || benda.jenis === 'balon' || benda.jenis === 'bom') {
    const r = benda.radius;
    if (benda.jenis === 'roda') {
      ctx.rotate((benda.putaran || 0));
      ctx.fillStyle = '#23272f';
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c8d2e0';
      ctx.beginPath(); ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#5a6a82';
      ctx.lineWidth = 4;
      for (let i = 0; i < 3; i++) {
        const a = i * Math.PI * 2 / 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9);
        ctx.stroke();
      }
    } else if (benda.jenis === 'balon') {
      ctx.fillStyle = '#e84393';
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath(); ctx.ellipse(-r * 0.35, -r * 0.35, r * 0.28, r * 0.18, -0.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8e2a5c';
      ctx.fillRect(-4, r - 2, 8, 7);
    } else {
      ctx.fillStyle = '#22252c';
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd23e';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('BOM', 0, 5);
      ctx.strokeStyle = '#8a6d2f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(8, -r - 10, 14, -r - 6);
      ctx.stroke();
      if (keadaan.mode === 'jalan') {
        ctx.fillStyle = '#ff8c2e';
        ctx.beginPath(); ctx.arc(15, -r - 6, 4, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
    return;
  }
  ctx.rotate(sudut);
  const w = benda.lebar;
  const h = benda.tinggi;
  if (benda.jenis === 'roket') {
    ctx.fillStyle = '#dfe6f2';
    ctx.beginPath();
    ctx.moveTo(-w / 2, -h / 2);
    ctx.lineTo(w / 2 - 12, -h / 2);
    ctx.lineTo(w / 2, 0);
    ctx.lineTo(w / 2 - 12, h / 2);
    ctx.lineTo(-w / 2, h / 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d63031';
    ctx.beginPath();
    ctx.moveTo(w / 2 - 12, -h / 2);
    ctx.lineTo(w / 2, 0);
    ctx.lineTo(w / 2 - 12, h / 2);
    ctx.fill();
    ctx.fillStyle = '#2d6cdf';
    ctx.beginPath(); ctx.arc(4, 0, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#57606f';
    ctx.fillRect(-w / 2 - 5, -5, 6, 10);
    if (keadaan.mode === 'jalan' && benda.bahanBakar > 0) {
      const api = 16 + Math.sin(keadaan.langkahJalan * 0.9) * 6;
      ctx.fillStyle = '#ff8c2e';
      ctx.beginPath();
      ctx.moveTo(-w / 2 - 5, -6);
      ctx.lineTo(-w / 2 - 5 - api, 0);
      ctx.lineTo(-w / 2 - 5, 6);
      ctx.fill();
      ctx.fillStyle = '#ffd23e';
      ctx.beginPath();
      ctx.moveTo(-w / 2 - 5, -3);
      ctx.lineTo(-w / 2 - 5 - api * 0.6, 0);
      ctx.lineTo(-w / 2 - 5, 3);
      ctx.fill();
    }
  } else if (benda.jenis === 'pegas') {
    ctx.fillStyle = '#39415a';
    ctx.fillRect(-w / 2, h / 2 - 5, w, 5);
    ctx.fillStyle = '#f5b301';
    ctx.fillRect(-w / 2, -h / 2, w, 6);
    ctx.strokeStyle = '#d63031';
    ctx.lineWidth = 3;
    ctx.beginPath();
    const ruas = 6;
    for (let i = 0; i <= ruas; i++) {
      const x = -w / 2 + 4 + (w - 8) * i / ruas;
      const y = i % 2 === 0 ? -h / 2 + 7 : h / 2 - 6;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  } else if (benda.jenis === 'muatan') {
    ctx.fillStyle = '#f5b301';
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeStyle = '#7a5800';
    ctx.lineWidth = 3;
    ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = '#7a5800';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MUATAN', 0, 5);
  } else {
    ctx.fillStyle = material.warna;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = material.warnaTerang;
    ctx.fillRect(-w / 2, -h / 2, w, 4);
    if (benda.material === 'kayu') gambarTeksturKayu(ctx, w, h);
    if (benda.material === 'baja') gambarTeksturBaja(ctx, w, h);
    if (benda.material === 'kaca') gambarTeksturKaca(ctx, w, h);
    ctx.strokeStyle = material.warnaGelap;
    ctx.lineWidth = 3;
    ctx.strokeRect(-w / 2, -h / 2, w, h);
    if (benda.jenis === 'peti') {
      ctx.strokeStyle = material.warnaGelap;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-w / 2, -h / 2);
      ctx.lineTo(w / 2, h / 2);
      ctx.moveTo(w / 2, -h / 2);
      ctx.lineTo(-w / 2, h / 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function gambarSambungan(ctx, dunia) {
  for (const c of dunia.constraint) {
    if (c.patah || !c.sambunganPemain) continue;
    if (c.jenis === 'tali') {
      ctx.strokeStyle = '#6d4c2f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(c.a.x, c.a.y);
      ctx.lineTo(c.b.x, c.b.y);
      ctx.stroke();
    } else if (c.jenis === 'pegas') {
      ctx.strokeStyle = '#d63031';
      ctx.lineWidth = 3;
      ctx.beginPath();
      const ruas = 8;
      for (let i = 0; i <= ruas; i++) {
        const t = i / ruas;
        const x = c.a.x + (c.b.x - c.a.x) * t;
        const y = c.a.y + (c.b.y - c.a.y) * t + (i % 2 === 0 ? -5 : 5);
        if (i === 0) ctx.moveTo(c.a.x, c.a.y); else ctx.lineTo(x, y);
      }
      ctx.lineTo(c.b.x, c.b.y);
      ctx.stroke();
    } else if (c.jenis === 'las') {
      ctx.fillStyle = '#2d6cdf';
      ctx.beginPath(); ctx.arc(c.a.x, c.a.y, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(c.b.x, c.b.y, 5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(45,108,223,0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(c.a.x, c.a.y); ctx.lineTo(c.b.x, c.b.y); ctx.stroke();
    }
  }
}

function gambarGhost(ctx, keadaan) {
  if (keadaan.mode !== 'bangun' || !keadaan.bangun.mouseDiDalam) return;
  const { x, y } = posisiGhostTersnap(keadaan.bangun);
  if (x < LEBAR_TOOLBAR) return;
  const ukuran = ukuranGhostAlat(keadaan.bangun.alatAktif);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(keadaan.bangun.sudutGhost);
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#12406e';
  ctx.lineWidth = 3;
  if (ukuran.lingkaran) {
    ctx.beginPath(); ctx.arc(0, 0, ukuran.w / 2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else {
    ctx.fillRect(-ukuran.w / 2, -ukuran.h / 2, ukuran.w, ukuran.h);
    ctx.strokeRect(-ukuran.w / 2, -ukuran.h / 2, ukuran.w, ukuran.h);
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(18,64,110,0.7)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x - 26, y); ctx.lineTo(x + 26, y);
  ctx.moveTo(x, y - 26); ctx.lineTo(x, y + 26);
  ctx.stroke();
}

function gambarToolbar(ctx, keadaan) {
  ctx.fillStyle = '#182236';
  ctx.fillRect(0, 0, LEBAR_TOOLBAR, TINGGI_LAYAR);
  ctx.strokeStyle = '#0a0f1c';
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, LEBAR_TOOLBAR, TINGGI_LAYAR);
  ctx.fillStyle = '#ffb02e';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('RANGKAI', 14, 34);
  ctx.fillStyle = '#cdd8f2';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('Sandbox Fisika', 14, 54);

  let y = 74;
  ctx.fillStyle = '#8fa3c8';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText('BAGIAN', 14, y);
  y += 8;
  for (const alat of ALAT_SPAWN) {
    const aktif = keadaan.bangun.alatAktif === alat.id;
    ctx.fillStyle = aktif ? '#ffb02e' : '#27334d';
    ctx.beginPath();
    ctx.roundRect(10, y, LEBAR_TOOLBAR - 20, 34, 7);
    ctx.fill();
    ctx.fillStyle = aktif ? '#241a05' : '#eef2ff';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(`${alat.tombol}  ${alat.nama}`, 18, y + 22);
    y += 40;
  }
  y += 6;
  ctx.fillStyle = '#8fa3c8';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText('SAMBUNG', 14, y);
  y += 8;
  for (const alat of ALAT_SAMBUNG) {
    const aktif = keadaan.bangun.alatAktif === alat.id;
    ctx.fillStyle = aktif ? '#ffb02e' : '#27334d';
    ctx.beginPath();
    ctx.roundRect(10, y, LEBAR_TOOLBAR - 20, 34, 7);
    ctx.fill();
    ctx.fillStyle = aktif ? '#241a05' : '#eef2ff';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(`${alat.tombol}  ${alat.nama}`, 18, y + 22);
    y += 40;
  }
  y += 6;
  ctx.fillStyle = '#8fa3c8';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText('MATERIAL (M)', 14, y);
  y += 8;
  const mat = MATERIAL[keadaan.bangun.materialAktif];
  ctx.fillStyle = mat.warna;
  ctx.beginPath();
  ctx.roundRect(10, y, LEBAR_TOOLBAR - 20, 34, 7);
  ctx.fill();
  ctx.fillStyle = '#141a29';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(mat.nama, 18, y + 22);
  y += 48;
  ctx.fillStyle = '#cdd8f2';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(`Sudut: ${sudutGhostDalamDerajat(keadaan.bangun)}°`, 14, y);
  y += 18;
  ctx.fillText(`Alat: ${namaAlatAktif(keadaan.bangun)}`, 14, y);
  y += 18;
  ctx.fillText(`Benda: ${keadaan.dunia.benda.length}`, 14, y);
}

function gambarHud(ctx, keadaan) {
  ctx.fillStyle = 'rgba(16,22,38,0.92)';
  ctx.fillRect(LEBAR_TOOLBAR, 0, LEBAR_LAYAR - LEBAR_TOOLBAR, TINGGI_HUD);
  const kontrak = kontrakDariId(keadaan.kontrakId);
  ctx.fillStyle = '#ffb02e';
  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Kontrak: ${kontrak.nama}`, LEBAR_TOOLBAR + 16, 27);
  ctx.fillStyle = '#dbe6ff';
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText(kontrak.petunjuk, LEBAR_TOOLBAR + 16, 49);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(`Skor ${keadaan.skor}`, LEBAR_LAYAR - 16, 27);
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = keadaan.mode === 'jalan' ? '#7dff9a' : '#ffd23e';
  const labelMode = keadaan.mode === 'jalan' ? '▶ JALAN' : keadaan.jeda ? '⏸ JEDA' : '🔨 BANGUN';
  ctx.fillText(labelMode, LEBAR_LAYAR - 16, 49);
}

function gambarEfekPartikel(ctx, efek) {
  for (const p of efek.partikel) {
    ctx.globalAlpha = Math.max(0, p.sisa / p.maks);
    ctx.fillStyle = p.warna;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.ukuran, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const t of efek.teks) {
    ctx.globalAlpha = Math.min(1, t.sisa / 40);
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#141a29';
    ctx.strokeText(t.teks, t.x, t.y);
    ctx.fillStyle = t.warna;
    ctx.fillText(t.teks, t.x, t.y);
  }
  ctx.globalAlpha = 1;
}

function gambarBanner(ctx, efek) {
  if (!efek.banner || efek.bannerSisa <= 0) return;
  const alpha = Math.min(1, efek.bannerSisa / 40);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(16,22,38,0.9)';
  ctx.beginPath();
  ctx.roundRect(LEBAR_TOOLBAR + 180, 130, LEBAR_LAYAR - LEBAR_TOOLBAR - 360, 130, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffb02e';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffb02e';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.fillText(efek.banner.judul, (LEBAR_TOOLBAR + LEBAR_LAYAR) / 2, 185);
  ctx.fillStyle = '#ffffff';
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillText(efek.banner.sub, (LEBAR_TOOLBAR + LEBAR_LAYAR) / 2, 222);
  ctx.restore();
}

function gambarLayarJudul(ctx, keadaan) {
  ctx.fillStyle = 'rgba(10,15,28,0.82)';
  ctx.fillRect(0, 0, LEBAR_LAYAR, TINGGI_LAYAR);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffb02e';
  ctx.font = 'bold 92px system-ui, sans-serif';
  ctx.fillText('RANGKAI', LEBAR_LAYAR / 2, 240);
  ctx.fillStyle = '#ffffff';
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText('Sandbox fisika: bangun, sambung, jalankan, dan lihat ia runtuh atau terbang!', LEBAR_LAYAR / 2, 292);
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillStyle = '#cdd8f2';
  const baris = [
    'Klik bagian di toolbar kiri, lalu klik arena untuk memasang (snap grid + ghost).',
    'R atau roda mouse memutar. Sambung dengan Tali (Q), Pegas (W), Las (E). Hapus (X).',
    'Spasi: Bangun ⇄ Jalan. Saat jalan: A/D mengemudi roda, roket & bom aktif.',
    'Selesaikan 6 kontrak: jembatan, antar muatan, menara, runtuh, tanjakan, angkat.',
    'Tekan C untuk ganti kontrak · M material · Enter mulai',
  ];
  baris.forEach((teks, i) => ctx.fillText(teks, LEBAR_LAYAR / 2, 360 + i * 34));
  ctx.fillStyle = '#7dff9a';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('Klik atau tekan Enter untuk mulai', LEBAR_LAYAR / 2, 600);
  ctx.fillStyle = '#ffb02e';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(`Kontrak awal: ${kontrakDariId(keadaan.kontrakId).nama}`, LEBAR_LAYAR / 2, 640);
}

export function gambarSatuBingkai(ctx, keadaan) {
  ctx.clearRect(0, 0, LEBAR_LAYAR, TINGGI_LAYAR);
  ctx.save();
  if (keadaan.efek.guncang > 0.4) {
    const g = keadaan.efek.guncang;
    ctx.translate((Math.random() - 0.5) * g, (Math.random() - 0.5) * g);
  }
  gambarLangit(ctx);
  gambarZonaDanGaris(ctx, keadaan);
  gambarPlatform(ctx, keadaan.dunia);
  gambarSambungan(ctx, keadaan.dunia);
  for (const benda of keadaan.dunia.benda) {
    if (benda.aktif) gambarSatuBenda(ctx, benda, keadaan);
  }
  gambarGhost(ctx, keadaan);
  gambarEfekPartikel(ctx, keadaan.efek);
  ctx.restore();
  gambarToolbar(ctx, keadaan);
  gambarHud(ctx, keadaan);
  gambarBanner(ctx, keadaan.efek);
  if (keadaan.layarJudul) gambarLayarJudul(ctx, keadaan);
}
