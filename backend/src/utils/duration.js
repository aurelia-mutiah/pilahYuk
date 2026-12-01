const UNITS = { s: 1, m: 60, h: 3600, d: 86400 };

// Ubah nilai gaya jsonwebtoken ("24h", "7d", "30m", "90s", atau detik polos)
// menjadi milidetik; null bila formatnya tidak dikenali.
const toMs = (value) => {
  const m = /^(\d+)\s*([smhd])?$/i.exec(String(value).trim());
  if (!m) return null;
  const unit = m[2] ? UNITS[m[2].toLowerCase()] : 1;
  return Number(m[1]) * unit * 1000;
};

module.exports = { toMs };
