// physics.js — mesin verlet RANGKAI: partikel, constraint jarak, tabrakan, dan patahan stres.

export function buatPartikel(x, y, massa) {
  return { x, y, px: x, py: y, massa, invMassa: massa > 0 ? 1 / massa : 0, terkunci: false };
}

export function buatConstraint(a, b, jenis, opsi = {}) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const jarak = Math.hypot(dx, dy) || 1;
  return {
    a, b, jenis,
    istirahat: Math.max(opsi.istirahat ?? jarak, 6),
    kaku: opsi.kaku ?? (jenis === 'pegas' ? 0.22 : jenis === 'tali' ? 0.85 : 1),
    ambangPatah: opsi.ambangPatah ?? (jenis === 'las' ? 0.34 : jenis === 'tali' ? 0.5 : 1.6),
    hanyaTarik: jenis === 'tali',
    patah: false,
    stres: 0,
  };
}

export function buatDuniaFisika() {
  return {
    partikel: [],
    constraint: [],
    benda: [],
    platform: [],
    gravitasi: 1500,
    langkah: 0,
    kejadian: [],
  };
}

export function tambahPartikelKeDunia(dunia, partikel) {
  dunia.partikel.push(partikel);
  return partikel;
}

export function tambahConstraintKeDunia(dunia, constraint) {
  dunia.constraint.push(constraint);
  return constraint;
}

export function beriImpulsKePartikel(partikel, ix, iy) {
  if (partikel.terkunci) return;
  partikel.px -= ix * partikel.invMassa;
  partikel.py -= iy * partikel.invMassa;
}

export function kecepatanPartikel(partikel) {
  return { vx: partikel.x - partikel.px, vy: partikel.y - partikel.py };
}

function integrasiPartikel(dunia, dt) {
  const g = dunia.gravitasi * dt * dt;
  for (const p of dunia.partikel) {
    if (p.terkunci) { p.px = p.x; p.py = p.y; continue; }
    const vx = (p.x - p.px) * 0.999;
    const vy = (p.y - p.py) * 0.999;
    p.px = p.x;
    p.py = p.y;
    p.x += vx;
    p.y += vy + g;
  }
}

function selesaikanConstraint(dunia) {
  for (const c of dunia.constraint) {
    if (c.patah) continue;
    const dx = c.b.x - c.a.x;
    const dy = c.b.y - c.a.y;
    const jarak = Math.hypot(dx, dy) || 0.0001;
    const selisih = (jarak - c.istirahat) / jarak;
    c.stres = Math.abs(jarak - c.istirahat) / c.istirahat;
    if (c.hanyaTarik && jarak <= c.istirahat) continue;
    const totalInv = c.a.invMassa + c.b.invMassa;
    if (totalInv === 0) continue;
    const koreksi = selisih * c.kaku;
    const ax = dx * koreksi * (c.a.invMassa / totalInv);
    const ay = dy * koreksi * (c.a.invMassa / totalInv);
    const bx = dx * koreksi * (c.b.invMassa / totalInv);
    const by = dy * koreksi * (c.b.invMassa / totalInv);
    if (!c.a.terkunci) { c.a.x += ax; c.a.y += ay; }
    if (!c.b.terkunci) { c.b.x -= bx; c.b.y -= by; }
  }
}

function periksaPatahanConstraint(dunia) {
  for (const c of dunia.constraint) {
    if (c.patah) continue;
    if (c.stres > c.ambangPatah) {
      c.patah = true;
      dunia.kejadian.push({ jenis: 'patah', x: (c.a.x + c.b.x) / 2, y: (c.a.y + c.b.y) / 2, sambungan: c.jenis });
    }
  }
}

function tabrakkanPartikelDenganPlatform(dunia) {
  for (const p of dunia.partikel) {
    if (p.terkunci) continue;
    for (const pl of dunia.platform) {
      const dekatX = Math.max(pl.x, Math.min(p.x, pl.x + pl.w));
      const dekatY = Math.max(pl.y, Math.min(p.y, pl.y + pl.h));
      const dx = p.x - dekatX;
      const dy = p.y - dekatY;
      const jarakKuadrat = dx * dx + dy * dy;
      const radius = 5;
      if (jarakKuadrat < radius * radius) {
        if (jarakKuadrat < 0.0001) {
          p.y = pl.y - radius;
          continue;
        }
        const jarak = Math.sqrt(jarakKuadrat);
        const dorong = (radius - jarak) / jarak;
        p.x += dx * dorong;
        p.y += dy * dorong;
        if (dy < 0) {
          const vx = p.x - p.px;
          p.px = p.x - vx * 0.82;
        }
      }
    }
  }
}

function tabrakkanPartikelAntarBenda(dunia) {
  const daftar = dunia.partikel;
  for (let i = 0; i < daftar.length; i++) {
    const a = daftar[i];
    for (let j = i + 1; j < daftar.length; j++) {
      const b = daftar[j];
      if (a.pemilik && a.pemilik === b.pemilik) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const minJarak = 11;
      const jarakKuadrat = dx * dx + dy * dy;
      if (jarakKuadrat > 0.0001 && jarakKuadrat < minJarak * minJarak) {
        const jarak = Math.sqrt(jarakKuadrat);
        const tumpang = (minJarak - jarak) / jarak * 0.5;
        const totalInv = a.invMassa + b.invMassa;
        if (totalInv === 0) continue;
        if (!a.terkunci) { a.x -= dx * tumpang * (a.invMassa / totalInv) * 2 * 0.5; a.y -= dy * tumpang * (a.invMassa / totalInv) * 2 * 0.5; }
        if (!b.terkunci) { b.x += dx * tumpang * (b.invMassa / totalInv) * 2 * 0.5; b.y += dy * tumpang * (b.invMassa / totalInv) * 2 * 0.5; }
      }
    }
  }
}

function batasiPartikelDiArena(dunia, lebar, tinggi) {
  for (const p of dunia.partikel) {
    if (p.x < 6) p.x = 6;
    if (p.x > lebar - 6) p.x = lebar - 6;
    if (p.y > tinggi - 6) p.y = tinggi - 6;
    if (p.y < 6) p.y = 6;
  }
}

export function jalankanLangkahFisika(dunia, dt, lebar, tinggi) {
  dunia.kejadian.length = 0;
  integrasiPartikel(dunia, dt);
  for (let iterasi = 0; iterasi < 6; iterasi++) {
    selesaikanConstraint(dunia);
    tabrakkanPartikelDenganPlatform(dunia);
    tabrakkanPartikelAntarBenda(dunia);
    batasiPartikelDiArena(dunia, lebar, tinggi);
  }
  periksaPatahanConstraint(dunia);
  dunia.langkah++;
}

export function pusatBenda(benda) {
  let x = 0, y = 0;
  for (const p of benda.partikel) { x += p.x; y += p.y; }
  const n = Math.max(1, benda.partikel.length);
  return { x: x / n, y: y / n };
}

export function sudutBenda(benda) {
  if (!benda.partikel[0] || !benda.partikel[1]) return benda.sudutAwal || 0;
  const a = benda.partikel[0];
  const b = benda.partikel[1];
  return Math.atan2(b.y - a.y, b.x - a.x) - (benda.sudutReferensi || 0);
}

export function ledakkanDiTitik(dunia, x, y, radius, kekuatan) {
  for (const p of dunia.partikel) {
    if (p.terkunci) continue;
    const dx = p.x - x;
    const dy = p.y - y;
    const jarak = Math.hypot(dx, dy) || 1;
    if (jarak < radius) {
      const skala = kekuatan * (1 - jarak / radius);
      beriImpulsKePartikel(p, (dx / jarak) * skala, (dy / jarak) * skala - skala * 0.35);
    }
  }
  dunia.kejadian.push({ jenis: 'ledakan', x, y });
}
