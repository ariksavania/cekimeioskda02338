const readline = require('readline/promises');
const { stdin: input, stdout: output } = require('process');

// ANSI Color Codes
const C = "\x1b[96m"; // Cyan
const G = "\x1b[92m"; // Green
const Y = "\x1b[93m"; // Yellow
const R = "\x1b[91m"; // Red
const W = "\x1b[0m";  // Reset warna

// Label Fixed Width
const LABEL_WIDTH = 26;

// === FUNGSI PERHITUNGAN LEBAR (ANTI-JEBOL & SUPPORT EMOJI) ===
function visLen(str) {
  // Menghilangkan kode warna ANSI
  let clean = str.replace(/\x1b\[[0-9;]*m/g, '');
  // Menghilangkan tag HTML (jika ada)
  clean = clean.replace(/<[^>]*>/g, '');
  // Mendeteksi jumlah emoji
  let emojiMatch = clean.match(/[\u{2300}-\u{23FF}\u{2600}-\u{27BF}\u{1F300}-\u{1F6FF}\u{1F700}-\u{1FAFF}]/gu);
  let emojiCount = emojiMatch ? emojiMatch.length : 0;
  // Menghitung panjang karakter Unicode (termasuk surrogate pairs)
  let stringLength = Array.from(clean).length;
  return stringLength + emojiCount;
}

// === FUNGSI PEMBUAT KOTAK (BOX BUILDER - LEBAR PRESISI 49) ===
function bTop() { console.log(` ${Y}╭` + "─".repeat(49) + `╮${W}`); }
function bMid() { console.log(` ${Y}├` + "─".repeat(49) + `┤${W}`); }
function bBot() { console.log(` ${Y}╰` + "─".repeat(49) + `╯${W}`); }

function bCenter(text, color) {
  const width = 49;
  let len = visLen(text);
  if (len > width) {
    let chars = Array.from(text);
    let truncated = "";
    for (let char of chars) {
      if (visLen(truncated + char + "...") > width) break;
      truncated += char;
    }
    text = truncated + "...";
    len = visLen(text);
  }
  let padTotal = width - len;
  let padLeft = Math.floor(padTotal / 2);
  let padRight = padTotal - padLeft;
  let content = " ".repeat(padLeft) + `${color}${text}${W}` + " ".repeat(padRight);
  console.log(` ${Y}│${content}${Y}│${W}`);
}

/**
 * Mencetak baris dengan dua kolom: label (kiri) dan nilai (kanan).
 * Label akan dipadding hingga LABEL_WIDTH, titik dua dan spasi ditambahkan otomatis.
 */
function bRowWrap(leftText, color1, rightText, color2) {
  const width = 49;

  // Cari posisi titik dua terakhir (sebagai pemisah label dan nilai)
  let colonPos = leftText.lastIndexOf(':');
  let labelPart = "";
  let hasColon = false;

  if (colonPos === -1) {
    labelPart = leftText;
    hasColon = false;
  } else {
    labelPart = leftText.substring(0, colonPos).trimEnd();
    hasColon = true;
  }

  // Padding label hingga LABEL_WIDTH
  let leftFull = "";
  if (hasColon) {
    let len = visLen(labelPart);
    if (len < LABEL_WIDTH) {
      labelPart += " ".repeat(LABEL_WIDTH - len);
    }
    // Tambahkan spasi, titik dua, spasi secara konsisten
    leftFull = labelPart + " : ";
  } else {
    leftFull = labelPart;
  }

  let leftLen = visLen(leftFull);

  if (rightText === "") {
    let content = `${color1}${leftFull}${W}` + " ".repeat(width - leftLen);
    console.log(` ${Y}│${content}${Y}│${W}`);
    return;
  }

  // Wrap nilai jika terlalu panjang
  let maxRight = width - leftLen;
  if (maxRight < 10) maxRight = 10;

  let words = rightText.split(" ");
  let lines = [];
  let current = "";

  for (let w of words) {
    let checkStr = current + (current === "" ? "" : " ") + w;
    let currLen = visLen(checkStr);
    if (currLen <= maxRight) {
      current = checkStr;
    } else {
      if (current !== "") lines.push(current);
      if (visLen(w) > maxRight) {
        let wChars = Array.from(w);
        while (visLen(wChars.join("")) > maxRight) {
          let chunk = "";
          while (wChars.length > 0 && visLen(chunk + wChars[0]) <= maxRight) {
            chunk += wChars.shift();
          }
          lines.push(chunk);
        }
        current = wChars.join("");
      } else {
        current = w;
      }
    }
  }
  if (current !== "") lines.push(current);

  lines.forEach((line, index) => {
    let lineLen = visLen(line);
    let pad = width - (leftLen + lineLen);
    if (pad < 0) pad = 0;

    let content = "";
    if (index === 0) {
      content = `${color1}${leftFull}${color2}${line}${W}` + " ".repeat(pad);
    } else {
      let spaceLeft = " ".repeat(leftLen);
      content = `${spaceLeft}${color2}${line}${W}` + " ".repeat(pad);
    }
    console.log(` ${Y}│${content}${Y}│${W}`);
  });
}

// === FUNGSI DETEKSI EMOTICON OTOMATIS ===
function getIcon(title) {
  let t = title.toLowerCase();
  if (t.includes('brand') || t.includes('model')) return "🏷️";
  if (t.includes('design')) return "🎨";
  if (t.includes('release') || t.includes('date')) return "📅";
  if (t.includes('sim')) return "💳";
  if (t.includes('display') || t.includes('screen')) return "📱";
  if (t.includes('hardware') || t.includes('cpu') || t.includes('chipset')) return "⚙️";
  if (t.includes('memory') || t.includes('ram') || t.includes('storage')) return "💾";
  if (t.includes('camera') || t.includes('video')) return "📷";
  if (t.includes('battery') || t.includes('charge')) return "🔋";
  if (t.includes('network') || t.includes('wifi') || t.includes('bluetooth')) return "📶";
  if (t.includes('sensor') || t.includes('features')) return "🌡️";
  if (t.includes('os') || t.includes('software')) return "💻";
  if (t.includes('sound') || t.includes('audio')) return "🔊";
  if (t.includes('body') || t.includes('weight')) return "⚖️";
  return "🔹";
}

// === RENDER HEADER ===
function renderHeader() {
  console.clear();
  console.log(`${C}  ██████╗ ███████╗██╗  ██╗ ██╗███╗   ███╗███████╗██╗${W}`);
  console.log(`${C} ██╔════╝ ██╔════╝██║ ██╔╝ ██║████╗ ████║██╔════╝██║${W}`);
  console.log(`${C} ██║      █████╗  █████╔╝  ██║██╔████╔██║█████╗  ██║${W}`);
  console.log(`${C} ██║      ██╔══╝  ██╔═██╗  ██║██║╚██╔╝██║██╔══╝  ██║${W}`);
  console.log(`${C} ╚██████╗ ███████╗██║  ██╗ ██║██║ ╚═╝ ██║███████╗██║${W}`);
  console.log(`${C}  ╚═════╝ ╚══════╝╚═╝  ╚═╝ ╚═╝╚═╝     ╚═╝╚══════╝╚═╝${W}`);
  bTop();
  bCenter("🤖 Bot Cek Spesifikasi IMEI", C);
  bCenter("👤 INDRALANA", G);
  bMid();
}

async function main() {
  const rl = readline.createInterface({ input, output });

  try {
    // === TAHAP 1: MEMINTA INPUT ===
    renderHeader();
    bCenter("💡 Tips: Ketik *#06# di HP untuk melihat IMEI", Y);
    bMid();
    
    const imeiInput = (await rl.question(` ${Y}│ ${C}📱 Masukkan 15 digit IMEI : ${W}`)).trim();

    if (!/^\d{15}$/.test(imeiInput)) {
      bMid();
      bCenter("❌ ERROR: Format tidak valid!", R);
      bCenter("Harus tepat 15 angka.", R);
      bBot();
      rl.close();
      process.exit(0);
    }

    // === TAHAP 2: LOADING SCREEN ===
    renderHeader();
    bRowWrap("  🎯 Target IMEI:", Y, imeiInput, W);
    bRowWrap("  ⏳ Status:", Y, "Memeriksa ke server...", W);
    bBot();

    // Fetch Request ke API
    const url = "https://dash.imei.info/api/check/0/?imei=" + encodeURIComponent(imeiInput) + "&API_KEY=f43f0d0c-27b0-408a-abd0-585fabea6adf";
    
    let response;
    let data;

    try {
      response = await fetch(url, {
        headers: {
          "accept": "application/json",
          "User-Agent": "okhttp/4.9.2"
        }
      });
      if (response.ok) {
        data = await response.json();
      }
    } catch (err) {
      // Menangani error koneksi
    }

    // === TAHAP 3: MENAMPILKAN HASIL ===
    renderHeader();
    bRowWrap("  🎯 Target IMEI:", Y, imeiInput, W);

    if (!response || !response.ok || !data) {
      bMid();
      bCenter("❌ ERROR", R);
      bCenter(`⚠️ Koneksi gagal (HTTP: ${response ? response.status : 'ERR'})`, R);
      bBot();
      rl.close();
      process.exit(0);
    }

    if (data && data.result) {
      const res = data.result;
      const header = res.header || {};

      bMid();
      bCenter("📊 INFORMASI PERANGKAT", G);
      bMid();

      bRowWrap("  🏷️ Brand:", C, header.brand || 'N/A', W);
      bRowWrap("  📲 Model:", C, header.model || 'N/A', W);
      bRowWrap("  🔑 IMEI:", C, header.imei || imeiInput, W);

      if (res.items && Array.isArray(res.items)) {
        for (let item of res.items) {
          const title = item.title || '';
          const role = item.role || '';
          const content = item.content || '-';

          // Filter data yang tidak diinginkan
          if (role === 'button' || role === 'group') continue;
          if (role === 'header' && (title.includes('Found an error?') || title.includes('Check'))) continue;

          const icon = getIcon(title);

          if (role === 'header') {
            bMid();
            bCenter(`${icon} ${title}`, Y);
          } else if (role === 'item') {
            bRowWrap(`  ${icon} ${title}:`, C, content, W);
          }
        }
      }
      bMid();
      bCenter("✅ PENGECEKAN SELESAI", G);
      bBot();
    } else {
      bMid();
      bCenter("❌ ERROR", R);
      bCenter("IMEI tidak ditemukan / server sibuk.", R);
      bBot();
    }
  } catch (e) {
    bMid();
    bCenter("❌ FATAL ERROR", R);
    bCenter(e.message || "Terjadi kesalahan sistem.", R);
    bBot();
  } finally {
    rl.close();
  }
}

main();
