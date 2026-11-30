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
      x: x + (acak() - 0.5) * 36, y: y + (acak() - 0.5) * 18,
      vx: (acak() - 0.5) * 220, vy: -acak() * 160 - 20,
      sisa: 44 + acak() * 34, maks: 78,
      ukuran: 5 + acak() * 9, warna: '#cbb98a', jenis: 'debu',
    });
  }
}

export function semprotkanPercik(efek, x, y, jumlah, rng) {
  const acak = rng || Math.random;
  for (let i = 0; i < jumlah; i++) {
    efek.partikel.push({
      x: x + (acak() - 0.5) * 24, y: y + (acak() - 0.5) * 24,
      vx: (acak() - 0.5) * 460, vy: -acak() * 380,
      sisa: 20 + acak() * 24, maks: 44,
      ukuran: 3 + acak() * 4, warna: acak() > 0.5 ? '#ffd23e' : '#ff8c2e', jenis: 'percik',
    });
  }
}

export function semprotkanKonfeti(efek, x, y, jumlah, rng) {
  const acak = rng || Math.random;
  const warnaKonfeti = ['#ffd23e', '#ff6b6b', '#7dff9a', '#4db2ff', '#e84393', '#ffffff'];
  for (let i = 0; i < jumlah; i++) {
    efek.partikel.push({
      x: x + (acak() - 0.5) * 120, y: y + (acak() - 0.5) * 40,
      vx: (acak() - 0.5) * 300, vy: -acak() * 340 - 60,
      sisa: 50 + acak() * 40, maks: 90,
      ukuran: 4 + acak() * 5, warna: warnaKonfeti[Math.floor(acak() * warnaKonfeti.length)],
      jenis: 'konfeti', putar: acak() * Math.PI * 2,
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
    p.vy += (p.jenis === 'debu' ? 60 : p.jenis === 'konfeti' ? 180 : 500) / 60;
    if (p.jenis === 'konfeti') { p.putar = (p.putar || 0) + 0.12; p.vx *= 0.99; }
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
  gradien.addColorStop(0, '#5ea9ef');
  gradien.addColorStop(0.55, '#a8d4f5');
  gradien.addColorStop(1, '#dff2ff');
  ctx.fillStyle = gradien;
  ctx.fillRect(0, 0, LEBAR_LAYAR, TINGGI_LAYAR);
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath();
  ctx.arc(1150, 110, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  for (const [x, y, s] of [[320, 110, 1], [620, 80, 0.8], [900, 140, 1.1], [480, 175, 0.65], [1060, 210, 0.7], [250, 215, 0.6]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, 58 * s, 20 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 34 * s, y + 4, 42 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(20,40,70,0.55)';
  ctx.lineWidth = 2.5;
  for (const [x, y] of [[420, 250], [470, 232], [840, 268]]) {
    ctx.beginPath();
    ctx.arc(x, y, 9, Math.PI * 1.15, Math.PI * 1.85);
    ctx.arc(x + 16, y, 9, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
  ctx.fillStyle = '#8fb4d9';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(180, 330);
  ctx.lineTo(330, 480);
  ctx.lineTo(500, 300);
  ctx.lineTo(660, 470);
  ctx.lineTo(830, 320);
  ctx.lineTo(990, 480);
  ctx.lineTo(1130, 350);
  ctx.lineTo(1280, 520);
  ctx.lineTo(1280, 800);
  ctx.lineTo(0, 800);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [x, y] of [[500, 300], [830, 320], [180, 330]]) {
    ctx.beginPath();
    ctx.moveTo(x - 26, y + 34);
    ctx.lineTo(x, y);
    ctx.lineTo(x + 26, y + 34);
    ctx.lineTo(x + 10, y + 24);
    ctx.lineTo(x, y + 34);
    ctx.lineTo(x - 10, y + 24);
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
  for (const [x, y, s] of [[300, 612, 1], [372, 596, 0.8], [700, 606, 0.9], [880, 618, 0.8], [980, 606, 0.7]]) {
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(x - 3 * s, y, 6 * s, 20 * s);
    ctx.fillStyle = '#2f7a3d';
    ctx.beginPath();
    ctx.arc(x, y - 12 * s, 17 * s, 0, Math.PI * 2);
    ctx.arc(x - 12 * s, y - 4 * s, 12 * s, 0, Math.PI * 2);
    ctx.arc(x + 12 * s, y - 4 * s, 12 * s, 0, Math.PI * 2);
    ctx.fill();
  }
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
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(zona.label, zona.x + zona.w / 2, zona.y - 44);
    ctx.strokeStyle = '#0c5c30';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(zona.x + zona.w - 14, zona.y + zona.h);
    ctx.lineTo(zona.x + zona.w - 14, zona.y - 34);
    ctx.stroke();
    ctx.fillStyle = '#1e9e57';
    ctx.beginPath();
    ctx.moveTo(zona.x + zona.w - 14, zona.y - 34);
    ctx.lineTo(zona.x + zona.w - 44, zona.y - 24);
    ctx.lineTo(zona.x + zona.w - 14, zona.y - 14);
    ctx.fill();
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
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('BOMB', 0, 4);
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
      const api = 30 + Math.sin(keadaan.langkahJalan * 0.9) * 9;
      ctx.fillStyle = 'rgba(240,240,245,0.55)';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(-w / 2 - 18 - i * 20, (i % 2 === 0 ? -3 : 3), 7 + i * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ff8c2e';
      ctx.beginPath();
      ctx.moveTo(-w / 2 - 5, -8);
      ctx.lineTo(-w / 2 - 5 - api, 0);
      ctx.lineTo(-w / 2 - 5, 8);
      ctx.fill();
      ctx.fillStyle = '#ffd23e';
      ctx.beginPath();
      ctx.moveTo(-w / 2 - 5, -4);
      ctx.lineTo(-w / 2 - 5 - api * 0.62, 0);
      ctx.lineTo(-w / 2 - 5, 4);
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
    ctx.font = 'bold 8px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAYLOAD', 0, 3);
  } else {
    ctx.fillStyle = material.warna;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = material.warnaTerang;
    ctx.fillRect(-w / 2, -h / 2, w, 4);
    if (benda.material === 'kayu') gambarTeksturKayu(ctx, w, h);
    if (benda.material === 'baja') gambarTeksturBaja(ctx, w, h);
    if (benda.material === 'kaca') gambarTeksturKaca(ctx, w, h);
    ctx.strokeStyle = material.warnaGelap;
    ctx.lineWidth = 4;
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

function warnaStresSambungan(c, warnaTenang) {
  const rasio = Math.min(1, (c.stres || 0) / Math.max(0.05, c.ambangPatah || 0.34));
  if (rasio < 0.45) return warnaTenang;
  if (rasio < 0.75) return '#f5b301';
  return '#e03131';
}

function gambarSambungan(ctx, dunia) {
  for (const c of dunia.constraint) {
    if (c.patah || !c.sambunganPemain) continue;
    if (c.jenis === 'tali') {
      ctx.strokeStyle = warnaStresSambungan(c, '#6d4c2f');
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(c.a.x, c.a.y);
      ctx.lineTo(c.b.x, c.b.y);
      ctx.stroke();
    } else if (c.jenis === 'pegas') {
      ctx.strokeStyle = warnaStresSambungan(c, '#d63031');
      ctx.lineWidth = 4;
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
      const warna = warnaStresSambungan(c, '#2d6cdf');
      ctx.strokeStyle = warna;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(c.a.x, c.a.y); ctx.lineTo(c.b.x, c.b.y); ctx.stroke();
      ctx.fillStyle = warna;
      ctx.beginPath(); ctx.arc(c.a.x, c.a.y, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(c.b.x, c.b.y, 6, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function gambarGhost(ctx, keadaan) {
  if (keadaan.mode !== 'bangun' || !keadaan.bangun.mouseDiDalam) return;
  const { x, y } = posisiGhostTersnap(keadaan.bangun);
  if (x < LEBAR_TOOLBAR) return;
  const ukuran = ukuranGhostAlat(keadaan.bangun.alatAktif);
  ctx.save();
  ctx.strokeStyle = 'rgba(18,64,110,0.55)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(x, 70); ctx.lineTo(x, y);
  ctx.moveTo(LEBAR_TOOLBAR + 4, y); ctx.lineTo(x, y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.translate(x, y);
  ctx.rotate(keadaan.bangun.sudutGhost);
  ctx.globalAlpha = 0.75;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#12406e';
  ctx.lineWidth = 4;
  if (ukuran.lingkaran) {
    ctx.beginPath(); ctx.arc(0, 0, ukuran.w / 2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, ukuran.w / 5, 0, Math.PI * 2); ctx.stroke();
  } else {
    ctx.fillRect(-ukuran.w / 2, -ukuran.h / 2, ukuran.w, ukuran.h);
    ctx.strokeRect(-ukuran.w / 2, -ukuran.h / 2, ukuran.w, ukuran.h);
  }
  ctx.restore();
  ctx.strokeStyle = '#12406e';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x - 34, y); ctx.lineTo(x + 34, y);
  ctx.moveTo(x, y - 34); ctx.lineTo(x, y + 34);
  ctx.stroke();
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#ffffff';
  const labelGhost = namaAlatAktif(keadaan.bangun).toUpperCase();
  ctx.strokeText(labelGhost, x, y - ukuran.h / 2 - 14);
  ctx.fillStyle = '#12406e';
  ctx.fillText(labelGhost, x, y - ukuran.h / 2 - 14);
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
  ctx.fillText('Physics Sandbox', 14, 54);

  let y = 74;
  ctx.fillStyle = '#8fa3c8';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText('PARTS', 14, y);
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
  ctx.fillText('CONNECT', 14, y);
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
  ctx.fillText(`Angle: ${sudutGhostDalamDerajat(keadaan.bangun)}°`, 14, y);
  y += 18;
  ctx.fillText(`Tool: ${namaAlatAktif(keadaan.bangun)}`, 14, y);
  y += 18;
  ctx.fillText(`Parts: ${keadaan.dunia.benda.length}`, 14, y);
}

function gambarHud(ctx, keadaan) {
  ctx.fillStyle = 'rgba(16,22,38,0.92)';
  ctx.fillRect(LEBAR_TOOLBAR, 0, LEBAR_LAYAR - LEBAR_TOOLBAR, TINGGI_HUD);
  const kontrak = kontrakDariId(keadaan.kontrakId);
  ctx.fillStyle = '#ffb02e';
  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Contract: ${kontrak.nama}`, LEBAR_TOOLBAR + 16, 27);
  ctx.fillStyle = '#dbe6ff';
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText(kontrak.petunjuk, LEBAR_TOOLBAR + 16, 49);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText(`Score ${keadaan.skor}`, LEBAR_LAYAR - 16, 27);
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillStyle = keadaan.mode === 'jalan' ? '#7dff9a' : '#ffd23e';
  const labelMode = keadaan.mode === 'jalan' ? '▶ RUN' : keadaan.jeda ? '⏸ PAUSED' : '🔨 BUILD';
  ctx.fillText(labelMode, LEBAR_LAYAR - 16, 49);
}

function gambarEfekPartikel(ctx, efek) {
  for (const p of efek.partikel) {
    ctx.globalAlpha = Math.max(0, p.sisa / p.maks);
    ctx.fillStyle = p.warna;
    if (p.jenis === 'konfeti') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.putar || 0);
      ctx.fillRect(-p.ukuran, -p.ukuran / 2, p.ukuran * 2, p.ukuran);
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.ukuran, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  for (const t of efek.teks) {
    ctx.globalAlpha = Math.min(1, t.sisa / 40);
    ctx.font = 'bold 46px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 9;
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
  ctx.roundRect(LEBAR_TOOLBAR + 150, 76, LEBAR_LAYAR - LEBAR_TOOLBAR - 300, 96, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffb02e';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffb02e';
  ctx.font = 'bold 36px system-ui, sans-serif';
  ctx.fillText(efek.banner.judul, (LEBAR_TOOLBAR + LEBAR_LAYAR) / 2, 118);
  ctx.fillStyle = '#ffffff';
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillText(efek.banner.sub, (LEBAR_TOOLBAR + LEBAR_LAYAR) / 2, 148);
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
  ctx.fillText('Physics sandbox: build it, link it, run it — watch it fly or collapse!', LEBAR_LAYAR / 2, 292);
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillStyle = '#cdd8f2';
  const baris = [
    'Pick a part on the left toolbar, then click the arena to place it (grid snap + ghost).',
    'R or mouse wheel rotates. Link with Rope (Q), Spring (W), Weld (E). Delete (X).',
    'Space: Build ⇄ Run. While running: A/D drive wheels; rockets and bombs are live.',
    'Clear 6 contracts: bridge, payload, tower, demolish, ramp, rescue.',
    'Press C for the next contract · M material · Enter to start',
  ];
  baris.forEach((teks, i) => ctx.fillText(teks, LEBAR_LAYAR / 2, 360 + i * 34));
  ctx.fillStyle = '#7dff9a';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('Click or press Enter to start', LEBAR_LAYAR / 2, 600);
  ctx.fillStyle = '#ffb02e';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(`First contract: ${kontrakDariId(keadaan.kontrakId).nama}`, LEBAR_LAYAR / 2, 640);
}

export function gambarSatuBingkai(ctx, keadaan) {
  ctx.clearRect(0, 0, LEBAR_LAYAR, TINGGI_LAYAR);
  ctx.save();
  if (keadaan.efek.guncang > 0.4) {
    const g = keadaan.efek.guncang;
    ctx.translate((Math.random() - 0.5) * g, (Math.random() - 0.5) * g);
  }
  gambarLangit(ctx);
  const kamera = keadaan.kameraShot;
  if (kamera) {
    ctx.translate(kamera.x, kamera.y);
    ctx.scale(kamera.skala, kamera.skala);
    ctx.translate(-kamera.pusatX, -kamera.pusatY);
  }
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
