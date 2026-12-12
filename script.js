const $ = id => document.getElementById(id);

/* Menu Mobile Responsif */
const menuBtn = $("menu-btn");
const navMenu = $("nav-menu");

function closeMenu() {
  navMenu.classList.remove("open");
  menuBtn.setAttribute("aria-expanded", "false");
  menuBtn.textContent = "☰";
}

menuBtn.onclick = e => {
  e.stopPropagation();
  const isOpen = navMenu.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", isOpen);
  menuBtn.textContent = isOpen ? "✕" : "☰";
};

navMenu.querySelectorAll("a").forEach(link => {
  link.onclick = () => closeMenu();
});

document.addEventListener("click", e => {
  if (!navMenu.contains(e.target) && e.target !== menuBtn) {
    closeMenu();
  }
});

addEventListener("resize", () => {
  if (window.innerWidth > 600) closeMenu();
  draw();
});

/* Tema Terang / Gelap */
const th = $("th");
th.onclick = () => {
  const d = document.documentElement;
  const dark = matchMedia("(prefers-color-scheme:dark)").matches;
  const cur = d.dataset.theme || (dark ? "dark" : "light");
  d.dataset.theme = cur === "dark" ? "light" : "dark";
  syncAnalogyColors();
  draw();
};

/* Grafik Perbandingan Kecepatan Mesin Pencocok Pola */
const F = [
  ["Memori DFA O(1)", n => 1, "#0d9488"],
  ["Trie / Tree O(log n)", n => Math.log2(n) || 0.1, "#16a34a"],
  ["Scan DFA O(n)", n => n, "#2563eb"],
  ["Suffix Sort O(n log n)", n => n * Math.log2(n), "#0284c7"],
  ["Earley CFG O(n²)", n => n * n, "#d97706"],
  ["Parser CYK O(n³)", n => n ** 3, "#db2777"],
  ["Backtrack ReDoS O(2ⁿ)", n => 2 ** n, "#dc2626"]
];

function draw() {
  const n = +$("nr").value;
  $("nv").textContent = n;
  const c = $("cv");
  if (!c) return;
  const r = devicePixelRatio || 1;
  const W = c.clientWidth;
  const H = c.clientHeight;
  c.width = W * r;
  c.height = H * r;

  const x = c.getContext("2d");
  x.scale(r, r);

  const mx = Math.max(...F.map(f => f[1](Math.max(n, 2))));
  const L = Math.log10(mx) + 0.2;
  const p = 30;
  const X = i => p + ((W - p - 10) * (i - 1)) / Math.max(n - 1, 1);
  const Y = v => H - 20 - ((H - 30) * Math.max(Math.log10(v) + 0.3, 0)) / (L + 0.3);

  x.strokeStyle = getComputedStyle(document.body).getPropertyValue("--bd");
  x.strokeRect(p, 10, W - p - 10, H - 30);

  F.forEach(f => {
    x.strokeStyle = f[2];
    x.lineWidth = 2;
    x.beginPath();
    for (let i = 1; i <= n; i++) {
      const px = X(i);
      const py = Y(f[1](i));
      i == 1 ? x.moveTo(px, py) : x.lineTo(px, py);
    }
    x.stroke();
  });

  $("ct").innerHTML =
    "<tr>" +
    F.map(f => `<th style="color:${f[2]}">${f[0]}</th>`).join("") +
    "</tr><tr>" +
    F.map(f => `<td class="m">${Math.round(f[1](n)).toLocaleString("id-ID")}</td>`).join("") +
    "</tr>";
}

if ($("nr")) {
  $("nr").oninput = draw;
  draw();
}

/* =========================================================
   BAGIAN 03: PETA APLIKASI CHOMSKY, SIMULATOR FSM & NFA -> DFA
   ========================================================= */
const CHOMSKY_DATA = [
  {
    badge: "Type-0: Turing Machine",
    bg: "var(--sf-high)",
    fg: "var(--tx)",
    complexity: "Komputasi Umum & Analisis Statis",
    machine: "Mesin Komputasi Universal & Batas Linter",
    desc: "Memiliki pita baca/tulis tak terbatas yang menjadi dasar seluruh arsitektur CPU modern. Sekaligus menjelaskan mengapa analisis kode statis (linter) tidak pernah bisa mendeteksi semua infinite loop secara sempurna (Halting Problem)."
  },
  {
    badge: "Type-1: Context-Sensitive",
    bg: "var(--ac-tint)",
    fg: "var(--ac)",
    complexity: "Type Checking & Analisis Semantik",
    machine: "Pemeriksaan Konteks Variabel & Bahasa Alami",
    desc: "Digunakan pada tahap semantic analyzer kompilator untuk memastikan variabel sudah dideklarasikan sebelum dipakai, kecocokan tipe data antar-argumen fungsi, serta analisis ketergantungan konteks pada linguistik komputasi."
  },
  {
    badge: "Type-2: Context-Free (PDA)",
    bg: "var(--ac3-tint)",
    fg: "var(--on-ac3-tint)",
    complexity: "Parser JSON, SQL, HTML & AST",
    machine: "Pushdown Automata & Tata Bahasa Bebas Konteks",
    desc: "Dilengkapi memori tumpukan (stack) untuk mengenali struktur bersarang dan rekursif. Menggerakkan parser bahasa pemrograman, pembaca muatan REST API (JSON/XML), evaluator rumus spreadsheet, hingga mesin kueri SQL."
  },
  {
    badge: "Type-3: Regular (FA)",
    bg: "var(--ac2-tint)",
    fg: "var(--on-ac2-tint)",
    complexity: "Regex · Lexer · Protokol TCP",
    machine: "Finite State Machine & Pencarian Pola",
    desc: "Digunakan pada mesin pencari teks (grep, VS Code), validasi input form, pemecah token compiler, lampu lalu lintas, vending machine, hingga state koneksi jaringan TCP."
  }
];

function selectChomsky(idx) {
  const d = CHOMSKY_DATA[idx];
  const badge = $("chomsky-type-badge");
  if (!badge) return;

  badge.textContent = d.badge;
  badge.style.background = d.bg;
  badge.style.color = d.fg;
  $("chomsky-complexity-badge").textContent = d.complexity;
  $("chomsky-machine").textContent = d.machine;
  $("chomsky-desc").textContent = d.desc;

  [0, 1, 2, 3].forEach(i => {
    const ring = $("ch-ring-" + i);
    if (ring) ring.style.opacity = i === idx ? "1" : "0.62";
  });
}

document.querySelectorAll(".ch-ring").forEach(ring => {
  ring.onclick = () => selectChomsky(+ring.dataset.ch);
});
selectChomsky(3);

// 2. Simulator FSM Alur Pesanan E-Commerce (Aplikasi 1)
const FSM_STATES = ["BUAT", "BAYAR", "KEMAS", "KIRIM", "TERIMA", "SELESAI"];
let fsmHead = 0;
let fsmSteps = 0;
let fsmVisited = new Set([0]);

function renderFSM() {
  const tape = $("tm-tape");
  if (!tape) return;

  tape.innerHTML = FSM_STATES.map((sym, i) => {
    const isHead = i === fsmHead;
    const isVisited = fsmVisited.has(i);
    const cls = isHead ? "head" : isVisited ? "visited" : "";
    return `<div class="tbo-tm-cell m ${cls}"><span>${sym}</span>${isHead ? "<small>▲</small>" : ""}</div>`;
  }).join("");

  $("tm-steps").textContent = `${fsmSteps} event`;
  $("tm-cells").textContent = `${fsmVisited.size} tahap`;
  $("tm-state-badge").textContent = `state: ${FSM_STATES[fsmHead]}`;
}

if ($("tm-step-btn")) {
  $("tm-step-btn").onclick = () => {
    if (fsmHead < FSM_STATES.length - 1) {
      fsmHead += 1;
      fsmSteps += 1;
      fsmVisited.add(fsmHead);
    }
    renderFSM();
  };
}

if ($("tm-reset-btn")) {
  $("tm-reset-btn").onclick = () => {
    fsmHead = 0;
    fsmSteps = 0;
    fsmVisited = new Set([0]);
    renderFSM();
  };
}
renderFSM();

// 3. Simulasi Kompilasi NFA -> DFA (Aplikasi 4)
const kSlider = $("k-slider");
function updateK(val) {
  const k = parseInt(val, 10);
  if (!$("k-badge")) return;
  $("k-badge").textContent = `k = ${k} state`;
  $("nfa-val").textContent = k.toLocaleString("id-ID");
  $("dfa-val").textContent = Math.pow(2, k).toLocaleString("id-ID");
}

if (kSlider) {
  kSlider.oninput = () => updateK(kSlider.value);
  updateK(5);
}

/* =========================================================
   BAGIAN 04: INSPEKTOR KEAMANAN SIBER, LANGSEC & NLP
   ========================================================= */
const CLASS_INFO = {
  p: {
    badge: "Aho-Corasick",
    badgeCls: "teal",
    tag: "Multi-Pattern DFA",
    tagCls: "pnp-sub-teal",
    title: "Pemindaian Tanda Tangan Malware Serentak",
    desc: "Menggabungkan ribuan pola string berbahaya ke dalam satu struktur pohon trie yang dilengkapi tautan kegagalan (failure links), sehingga seluruh pola dipindai sekaligus dalam waktu linear terhadap panjang paket jaringan.",
    examples: "Snort IDS, Suricata, ClamAV Antivirus, Filter Spam"
  },
  np: {
    badge: "IDS & WAF",
    badgeCls: "blue",
    tag: "Inspeksi Lalu Lintas",
    tagCls: "pnp-sub-blue",
    title: "Web Application Firewall & Deteksi Intrusi",
    desc: "Memeriksa header HTTP, payload API, dan muatan paket TCP menggunakan aturan ekspresi reguler terkompilasi untuk memblokir pola serangan umum sebelum menyentuh server aplikasi.",
    examples: "Cloudflare WAF, ModSecurity, Suricata Ruleset"
  },
  npc: {
    badge: "Anti-ReDoS & FST",
    badgeCls: "neut",
    tag: "Otomata Deterministik",
    tagCls: "pnp-sub-blue",
    title: "Mesin Bebas Backtracking & Transduksi Simbol",
    desc: "Pada keamanan siber, mesin DFA/RE2 mencegah kelumpuhan CPU akibat ReDoS. Pada NLP, Finite-State Transducer (FST) memetakan kata berimbuhan menjadi kata dasar secara deterministik.",
    examples: "Google RE2, Rust Regex Crate, Stemmer Morfologi Bahasa Indonesia"
  },
  nphard: {
    badge: "LangSec & CFG",
    badgeCls: "rose",
    tag: "Tata Bahasa Formal",
    tagCls: "pnp-sub-rose",
    title: "Validasi Grammar Ketat & Analisis Sintaksis",
    desc: "LangSec mewajibkan spesifikasi tata bahasa masukan yang tegas untuk mencegah SQL Injection & XSS, sementara CFG di NLP membedah struktur frasa nomina dan verba pada asisten suara.",
    examples: "Prepared Statements, Protocol Buffers, Parser Sintaksis NLP"
  }
};

function selectClass(key) {
  const d = CLASS_INFO[key];
  const badge = $("cls-badge");
  if (!d || !badge) return;

  badge.textContent = d.badge;
  badge.className = `pnp-badge ${d.badgeCls}`;
  const tag = $("cls-tag");
  tag.textContent = d.tag;
  tag.className = `m ${d.tagCls}`;
  $("cls-title").textContent = d.title;
  $("cls-desc").textContent = d.desc;
  $("cls-examples").textContent = d.examples;
}

document.querySelectorAll(".venn-zone").forEach(zone => {
  zone.onclick = () => selectClass(zone.dataset.cls);
});

const btnPneqNp = $("btn-pneqnp");
const btnPeqNp = $("btn-peqnp");
if (btnPneqNp && btnPeqNp) {
  btnPneqNp.onclick = () => {
    $("world-neq").removeAttribute("hidden");
    $("world-eq").setAttribute("hidden", "");
    btnPneqNp.classList.add("active");
    btnPeqNp.classList.remove("active");
    selectClass("p");
  };
  btnPeqNp.onclick = () => {
    $("world-neq").setAttribute("hidden", "");
    $("world-eq").removeAttribute("hidden");
    btnPeqNp.classList.add("active");
    btnPneqNp.classList.remove("active");
    selectClass("npc");
  };
}
selectClass("p");

// Lab Interaktif: Simulasi ReDoS & Stemmer FST Bahasa Indonesia
const tabSudoku = $("tab-sudoku");
const tabFactor = $("tab-factor");
if (tabSudoku && tabFactor) {
  tabSudoku.onclick = () => {
    $("panel-sudoku").removeAttribute("hidden");
    $("panel-factor").setAttribute("hidden", "");
    tabSudoku.classList.add("active");
    tabFactor.classList.remove("active");
  };
  tabFactor.onclick = () => {
    $("panel-sudoku").setAttribute("hidden", "");
    $("panel-factor").removeAttribute("hidden");
    tabFactor.classList.add("active");
    tabSudoku.classList.remove("active");
  };
}

const REDOS_IDLE = ["a", "a", "a", "a", "a", "a", "a", "a", "a", "a", "a", "a", "a", "a", "a", "X"];
const REDOS_ACTIVE = ["↺", "↺", "↺", "↺", "↺", "↺", "↺", "↺", "↺", "↺", "↺", "↺", "↺", "↺", "↺", "✘"];

function renderRedosGrid(cells, triggered) {
  const grid = $("sudoku-grid");
  if (!grid) return;
  grid.innerHTML = cells.map((val, idx) => {
    const cls = triggered
      ? (idx === 15 ? "valid" : "given")
      : (val === "X" ? "given" : "");
    return `<div class="pnp-sudoku-cell ${cls}">${val}</div>`;
  }).join("");
}

if ($("btn-verify-sudoku")) {
  $("btn-verify-sudoku").onclick = () => {
    renderRedosGrid(REDOS_ACTIVE, true);
    $("sudoku-status").innerHTML = `
      <span>NFA backtracking mencoba <code class="m">2¹⁵ = 32.768</code> kombinasi cabang sebelum gagal di karakter <code class="m">X</code>! Mesin <b>DFA</b> menolaknya dalam <b>16 langkah</b>.</span>
      <strong class="m pnp-sub-rose">ReDoS Terpicu</strong>
    `;
  };
}

if ($("btn-reset-sudoku")) {
  $("btn-reset-sudoku").onclick = () => {
    renderRedosGrid(REDOS_IDLE, false);
    $("sudoku-status").innerHTML = `
      <span>Status mesin: Siap memindai string masukan dengan pola ^(a+)+$.</span>
      <strong class="m pnp-sub-rose">Siaga</strong>
    `;
  };
}
renderRedosGrid(REDOS_IDLE, false);

if ($("btn-verify-factor")) {
  $("btn-verify-factor").onclick = () => {
    $("factor-p").textContent = "me- + -kan";
    $("factor-q").textContent = "\"baca\"";
    $("factor-status").innerHTML = `
      <span>Transduksi FST selesai: prefiks <code class="m">mem-</code> dan sufiks <code class="m">-kan</code> dikupas menghasilkan lemma <code class="m">baca</code>.</span>
      <strong class="m pnp-sub-teal">Tertransduksi</strong>
    `;
  };
}

/* =========================================================
   BAGIAN 05: KUIS EVALUASI (20 NOMOR + REVIEW HASIL LENGKAP)
   ========================================================= */
const Q = [
  // Bagian 01: Pengantar & 6 Domain Utama (1–5)
  {
    cat: "01 · Pengantar",
    q: "Mengapa model Finite State Machine (FSM) banyak digunakan dalam perancangan perangkat lunak dan perangkat keras?",
    ans: "Karena mampu memodelkan kondisi terbatas dan transisi antar-state secara deterministik tanpa celah logika",
    opts: [
      "Karena mampu menyimpan data riwayat dalam jumlah tak terbatas tanpa memori",
      "Karena mampu memodelkan kondisi terbatas dan transisi antar-state secara deterministik tanpa celah logika",
      "Karena menggantikan seluruh kebutuhan basis data relasional pada server"
    ],
    exp: "FSM menjaga sistem tetap berada pada state yang valid dan secara otomatis menolak transisi ilegal yang tidak didefinisikan dalam diagram transisinya."
  },
  {
    cat: "01 · Pengantar",
    q: "Manakah pasangan yang tepat antara konsep Teori Bahasa Formal & Otomata dan penerapannya di dunia nyata?",
    ans: "Regular Expression (DFA) untuk pencocokan pola teks dan Pushdown Automata untuk validasi struktur bersarang",
    opts: [
      "Regular Expression (DFA) untuk pencocokan pola teks dan Pushdown Automata untuk validasi struktur bersarang",
      "Finite Automata tanpa memori untuk mem-parse tag HTML bersarang tak terbatas",
      "Mesin Turing untuk menggantikan fungsi kabel jaringan fisik"
    ],
    exp: "DFA bekerja efisien untuk pola reguler (pencarian teks, tokenisasi), sedangkan PDA memiliki tumpukan (stack) untuk struktur bersarang seperti kode dan kurung."
  },
  {
    cat: "01 · Pengantar",
    q: "Pada protokol jaringan internet TCP, bagaimana siklus hidup koneksi antara klien dan server dikelola?",
    ans: "Melalui diagram Finite State Machine dengan state seperti LISTEN, SYN_SENT, ESTABLISHED, dan CLOSED",
    opts: [
      "Melalui diagram Finite State Machine dengan state seperti LISTEN, SYN_SENT, ESTABLISHED, dan CLOSED",
      "Dengan menebak secara acak paket data yang masuk tanpa memperhatikan urutan",
      "Menggunakan tata bahasa bebas konteks untuk menghitung alamat IP"
    ],
    exp: "Protokol TCP merupakan implementasi klasik Finite State Machine untuk memastikan proses jabat tangan (handshake) dan pemutusan koneksi berlangsung teratur."
  },
  {
    cat: "01 · Pengantar",
    q: "Apa peran utama tata bahasa formal (Grammar) dalam pertukaran data antar-sistem seperti JSON atau SQL?",
    ans: "Menetapkan aturan sintaksis yang presisi sehingga mesin dapat mengurai data tanpa ambiguitas",
    opts: [
      "Mempercepat kecepatan koneksi internet fisik di kabel serat optik",
      "Menetapkan aturan sintaksis yang presisi sehingga mesin dapat mengurai data tanpa ambiguitas",
      "Menghapus kebutuhan validasi keamanan pada aplikasi web"
    ],
    exp: "Tata bahasa formal menjamin bahwa struktur data atau perintah kueri ditafsirkan secara seragam oleh setiap parser yang membacanya."
  },
  {
    cat: "01 · Pengantar",
    q: "Dalam bioinformatika, bagaimana sekuens DNA dimodelkan menggunakan konsep bahasa formal?",
    ans: "Sebagai string panjang di atas alfabet empat simbol Σ = {A, C, G, T} untuk pencarian motif gen",
    opts: [
      "Sebagai string panjang di atas alfabet empat simbol Σ = {A, C, G, T} untuk pencarian motif gen",
      "Sebagai bilangan biner yang hanya terdiri dari angka 0 dan 1",
      "Sebagai mesin penjual otomatis yang menerima koin"
    ],
    exp: "Untai DNA direpresentasikan sebagai kata/string di atas alfabet 4 basa nukleotida sehingga algoritma otomata dapat mencari motif genetik dengan cepat."
  },

  // Bagian 02: Compiler, Interpreter & Regular Expression (6–10)
  {
    cat: "02 · Compiler & Regex",
    q: "Apa tugas utama tahap Lexical Analyzer (Scanner) pada sebuah kompilator?",
    ans: "Memecah aliran karakter kode sumber menjadi unit bermakna terkecil yang disebut token",
    opts: [
      "Memecah aliran karakter kode sumber menjadi unit bermakna terkecil yang disebut token",
      "Menjalankan kode biner hasil kompilasi langsung di atas prosesor",
      "Memperbaiki kesalahan logika bisnis yang ditulis programmer"
    ],
    exp: "Lexical Analyzer menggunakan aturan Regular Expression yang dikompilasi ke DFA untuk mengelompokkan karakter menjadi keyword, identifier, operator, dan literal."
  },
  {
    cat: "02 · Compiler & Regex",
    q: "Mengapa secara teoretis Regular Expression murni (DFA) tidak mampu mem-parse tag HTML bersarang dengan kedalaman sembarang?",
    ans: "Karena DFA hanya memiliki memori terbatas (state saat ini) dan tidak mempunyai stack untuk menghitung kedalaman tag",
    opts: [
      "Karena DFA hanya memiliki memori terbatas (state saat ini) dan tidak mempunyai stack untuk menghitung kedalaman tag",
      "Karena HTML tidak menggunakan karakter huruf alfabet standar",
      "Karena DFA hanya bisa membaca string dari kanan ke kiri"
    ],
    exp: "Menurut Pumping Lemma untuk bahasa reguler, menghitung pasangan pembuka dan penutup bersarang membutuhkan memori tumpukan (stack) milik Pushdown Automata."
  },
  {
    cat: "02 · Compiler & Regex",
    q: "Urutan algoritma standar yang digunakan mesin Regex modern untuk mengubah pola ekspresi reguler menjadi DFA yang siap dijalankan cepat adalah...",
    ans: "Konstruksi Thompson (Regex → ε-NFA) dilanjutkan Subset Construction (NFA → DFA)",
    opts: [
      "Konstruksi Thompson (Regex → ε-NFA) dilanjutkan Subset Construction (NFA → DFA)",
      "Algoritma Dijkstra dilanjutkan Bubble Sort",
      "Metode Pumping Lemma dilanjutkan Halting Problem"
    ],
    exp: "Konstruksi Thompson membangun ε-NFA secara modular dari ekspresi reguler, lalu Subset Construction mengubahnya menjadi DFA deterministik."
  },
  {
    cat: "02 · Compiler & Regex",
    q: "Berapa kompleksitas waktu dan ruang sebuah mesin DFA murni saat memindai teks masukan sepanjang n karakter?",
    ans: "Waktu linear O(n) dan memori konstan O(1)",
    opts: [
      "Waktu linear O(n) dan memori konstan O(1)",
      "Waktu eksponensial O(2ⁿ) dan memori kuadratik O(n²)",
      "Waktu konstan O(1) dan memori eksponensial O(2ⁿ)"
    ],
    exp: "DFA membaca setiap karakter tepat satu kali tanpa pernah mundur (O(n)) dan hanya menyimpan pointer state aktif saat ini (O(1))."
  },
  {
    cat: "02 · Compiler & Regex",
    q: "Tahap kompilator mana yang bertugas menyusun aliran token menjadi Abstract Syntax Tree (AST) menggunakan Context-Free Grammar?",
    ans: "Syntax Analyzer / Parser",
    opts: [
      "Syntax Analyzer / Parser",
      "Lexical Analyzer / Scanner",
      "Register Allocator"
    ],
    exp: "Parser memverifikasi urutan token terhadap aturan produksi Context-Free Grammar (CFG) dan membangun pohon sintaksis AST."
  },

  // Bagian 03: Desain Sistem FSM & Parsing Data (11–15)
  {
    cat: "03 · FSM & Parsing",
    q: "Dalam sistem transaksi e-commerce yang dirancang memakai FSM, apa yang terjadi jika sistem menerima event 'kirim_barang' saat pesanan masih berada di state 'DIBUAT'?",
    ans: "Transisi ditolak karena tidak ada panah transisi sah δ(DIBUAT, kirim_barang) sebelum melewati state DIBAYAR",
    opts: [
      "Transisi ditolak karena tidak ada panah transisi sah δ(DIBUAT, kirim_barang) sebelum melewati state DIBAYAR",
      "Pesanan otomatis dianggap lunas dan langsung dikirim ke pembeli",
      "Sistem menghapus seluruh riwayat transaksi pengguna"
    ],
    exp: "FSM mencegah loncatan status ilegal dengan hanya mengizinkan perpindahan state sesuai fungsi transisi δ yang terdefinisi."
  },
  {
    cat: "03 · FSM & Parsing",
    q: "Bagaimana teknik Recursive Descent Parsing memanfaatkan konsep Pushdown Automata (PDA) saat mengurai JSON atau ekspresi matematika?",
    ans: "Memanfaatkan call stack fungsi rekursif sebagai memori tumpukan untuk menangani struktur bersarang dan prioritas operator",
    opts: [
      "Memanfaatkan call stack fungsi rekursif sebagai memori tumpukan untuk menangani struktur bersarang dan prioritas operator",
      "Menyimpan seluruh file JSON ke dalam satu variabel boolean tunggal",
      "Mengabaikan seluruh tanda kurung buka dan kurung tutup"
    ],
    exp: "Setiap pemanggilan fungsi rekursif pada aturan non-terminal CFG otomatis menggunakan call stack program layaknya stack pada PDA."
  },
  {
    cat: "03 · FSM & Parsing",
    q: "Apa fungsi perkakas seperti Lex/Flex dan Yacc/Bison/ANTLR dalam pengembangan bahasa pemrograman?",
    ans: "Membangkitkan kode Lexer (DFA) dan Parser (PDA) secara otomatis dari spesifikasi Regex dan Context-Free Grammar",
    opts: [
      "Membangkitkan kode Lexer (DFA) dan Parser (PDA) secara otomatis dari spesifikasi Regex dan Context-Free Grammar",
      "Mengompresi ukuran gambar dan video di dalam halaman web",
      "Menggantikan sistem operasi pada server cloud"
    ],
    exp: "Parser generator menerjemahkan aturan formal Regex dan CFG langsung menjadi kode mesin pengenal bahasa yang teroptimasi."
  },
  {
    cat: "03 · FSM & Parsing",
    q: "Apa tujuan utama teknik Model Checking pada sistem kritis seperti perangkat lunak penerbangan atau desain prosesor?",
    ans: "Memeriksa seluruh ruang state model otomata secara matematis untuk membuktikan tidak adanya kondisi berbahaya",
    opts: [
      "Memeriksa seluruh ruang state model otomata secara matematis untuk membuktikan tidak adanya kondisi berbahaya",
      "Mempercantik tampilan antarmuka pengguna pada kokpit pesawat",
      "Mengurangi jumlah kabel listrik pada papan sirkuit"
    ],
    exp: "Model checking memverifikasi properti keamanan dan keandalan sistem berbasis jaringan otomata sebelum perangkat keras diproduksi."
  },
  {
    cat: "03 · FSM & Parsing",
    q: "Mengapa mesin Regex modern seperti Google RE2 menggunakan pendekatan konstruksi DFA bertahap (lazy DFA)?",
    ans: "Untuk menjaga kecepatan pencocokan O(n) tanpa memicu ledakan memori 2ᵏ state di awal kompilasi",
    opts: [
      "Untuk menjaga kecepatan pencocokan O(n) tanpa memicu ledakan memori 2ᵏ state di awal kompilasi",
      "Karena RE2 tidak mendukung karakter angka dan tanda baca",
      "Agar mesin Regex selalu menggunakan backtracking eksponensial"
    ],
    exp: "Lazy DFA hanya membangun transisi state DFA yang benar-benar dilewati saat memindai teks, menghindari pembengkakan 2ᵏ state sekaligus."
  },

  // Bagian 04: Keamanan Siber, LangSec & NLP (16–20)
  {
    cat: "04 · Keamanan & NLP",
    q: "Bagaimana cara kerja algoritma Aho-Corasick pada sistem deteksi intrusi jaringan seperti Snort dan Suricata?",
    ans: "Menggabungkan ribuan pola malware ke dalam satu otomata trie dengan failure links agar dipindai serentak dalam waktu O(n)",
    opts: [
      "Menggabungkan ribuan pola malware ke dalam satu otomata trie dengan failure links agar dipindai serentak dalam waktu O(n)",
      "Memindai paket jaringan satu per satu secara terpisah untuk setiap tanda tangan virus",
      "Mengenkripsi seluruh lalu lintas jaringan agar tidak bisa dibaca firewall"
    ],
    exp: "Aho-Corasick adalah otomata deterministik multi-pola yang memungkinkan IDS memeriksa ribuan signature serangan dalam satu kali lintasan paket."
  },
  {
    cat: "04 · Keamanan & NLP",
    q: "Apa yang dimaksud dengan serangan ReDoS (Regular Expression Denial of Service)?",
    ans: "Eksploitasi pola regex ambigu pada mesin NFA backtracking dengan input khusus sehingga waktu pemrosesan melonjak O(2ⁿ)",
    opts: [
      "Eksploitasi pola regex ambigu pada mesin NFA backtracking dengan input khusus sehingga waktu pemrosesan melonjak O(2ⁿ)",
      "Serangan pembanjiran kabel jaringan dengan paket ping berukuran besar",
      "Pencurian kata sandi melalui email phishing"
    ],
    exp: "Pola seperti ^(a+)+$ memaksa mesin NFA backtracking mencoba kombinasi percabangan eksponensial saat menemui karakter akhir yang tidak cocok."
  },
  {
    cat: "04 · Keamanan & NLP",
    q: "Apa prinsip utama paradigma keamanan perangkat lunak LangSec (Language-Theoretic Security)?",
    ans: "Mendefinisikan tata bahasa input secara formal dan memvalidasinya secara menyeluruh sebelum menyentuh logika bisnis",
    opts: [
      "Mendefinisikan tata bahasa input secara formal dan memvalidasinya secara menyeluruh sebelum menyentuh logika bisnis",
      "Mengizinkan semua karakter input masuk lalu menyaringnya setelah disimpan di basis data",
      "Menggunakan parser yang berbeda-beda di setiap layanan mikro agar lebih bervariasi"
    ],
    exp: "LangSec mencegah celah injeksi (SQLi, XSS) dengan memastikan hanya input yang sah sesuai spesifikasi grammar formal yang diterima sistem."
  },
  {
    cat: "04 · Keamanan & NLP",
    q: "Mengapa Finite-State Transducer (FST) sangat efektif digunakan untuk proses stemming morfologi dalam Pemrosesan Bahasa Alami (NLP)?",
    ans: "Karena FST mampu membaca kata berimbuhan sekaligus menghasilkan keluaran berupa kata dasar pada setiap transisinya",
    opts: [
      "Karena FST mampu membaca kata berimbuhan sekaligus menghasilkan keluaran berupa kata dasar pada setiap transisinya",
      "Karena FST hanya bisa menghasilkan jawaban Ya atau Tidak tanpa keluaran teks",
      "Karena FST tidak memerlukan aturan tata bahasa sama sekali"
    ],
    exp: "Berbeda dengan Finite Automata biasa yang sekadar menerima/menolak string, FST memetakan pita masukan menjadi pita keluaran (transduksi)."
  },
  {
    cat: "04 · Keamanan & NLP",
    q: "Apa pedoman terbaik dalam memilih model otomata saat merancang komponen perangkat lunak?",
    ans: "Gunakan model mesin paling sederhana pada Hierarki Chomsky yang cukup untuk mengenali bahasa masalah tersebut",
    opts: [
      "Gunakan model mesin paling sederhana pada Hierarki Chomsky yang cukup untuk mengenali bahasa masalah tersebut",
      "Selalu gunakan Mesin Turing penuh untuk sekadar memvalidasi nomor telepon",
      "Gunakan Regular Expression untuk mem-parse seluruh kode sumber bahasa C++"
    ],
    exp: "Memilih mesin paling sederhana (misalnya FA untuk pola reguler, PDA untuk struktur bersarang) menjamin efisiensi memori, kecepatan eksekusi, dan kemudahan verifikasi."
  }
];

let qi = 0;
let sc = 0;
let quizHistory = [];
let reviewFilter = "all";

function getGradeLabel(pct) {
  if (pct >= 85) return { label: "Sangat Menguasai", cls: "teal" };
  if (pct >= 70) return { label: "Baik & Paham", cls: "blue" };
  if (pct >= 50) return { label: "Cukup, Perlu Latihan", cls: "warn" };
  return { label: "Perlu Mengulang Materi", cls: "rose" };
}

function renderQuizReview() {
  const z = $("qz");
  const total = Q.length;
  const wrong = total - sc;
  const pct = Math.round((sc / total) * 100);
  const grade = getGradeLabel(pct);

  const cats = ["01 · Pengantar", "02 · Compiler & Regex", "03 · FSM & Parsing", "04 · Keamanan & NLP"];
  const catStats = cats.map(c => {
    const items = quizHistory.filter(h => Q[h.idx].cat === c);
    const correctCount = items.filter(h => h.ok).length;
    return { cat: c, correct: correctCount, total: items.length };
  });

  const filtered = quizHistory.filter(h => {
    if (reviewFilter === "wrong") return !h.ok;
    if (reviewFilter === "correct") return h.ok;
    return true;
  });

  z.innerHTML = `
    <div class="qz-summary">
      <div class="qz-score-hero">
        <div>
          <span class="m qz-cat">Hasil Evaluasi Akhir</span>
          <h3 style="margin:4px 0 6px">Skor Anda: <span class="m">${sc} / ${total}</span> (${pct}%)</h3>
          <p class="fb" style="margin:0">Tinjau kembali jawaban dan pembahasan setiap nomor di bawah ini untuk memperkuat pemahaman penerapan TBFO.</p>
        </div>
        <span class="qz-grade-badge ${grade.cls}">${grade.label}</span>
      </div>

      <div class="qz-stat-grid">
        <div class="qz-stat-card ok">
          <span>Jawaban Benar</span>
          <strong class="m">${sc} Soal</strong>
        </div>
        <div class="qz-stat-card no">
          <span>Jawaban Salah</span>
          <strong class="m">${wrong} Soal</strong>
        </div>
        <div class="qz-stat-card">
          <span>Akurasi Total</span>
          <strong class="m">${pct}%</strong>
        </div>
      </div>

      <div class="qz-breakdown">
        <strong style="font-size:13.5px">Rincian Penguasaan per Bagian:</strong>
        <div class="qz-bd-grid">
          ${catStats.map(st => {
            const p = st.total ? Math.round((st.correct / st.total) * 100) : 0;
            return `
              <div class="qz-bd-item">
                <div class="qz-bd-top">
                  <span>${st.cat}</span>
                  <strong class="m">${st.correct}/${st.total}</strong>
                </div>
                <div class="qz-track">
                  <div class="qz-fill" style="width:${p}%"></div>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    </div>

    <div class="qz-rev-head">
      <h4 style="margin:0;font-size:17px">Review Pembahasan Soal (${filtered.length})</h4>
      <div class="pnp-seg" role="group" aria-label="Filter review soal">
        <button type="button" class="qz-flt ${reviewFilter === "all" ? "active" : ""}" data-flt="all">Semua (${total})</button>
        <button type="button" class="qz-flt ${reviewFilter === "wrong" ? "active" : ""}" data-flt="wrong">Salah (${wrong})</button>
        <button type="button" class="qz-flt ${reviewFilter === "correct" ? "active" : ""}" data-flt="correct">Benar (${sc})</button>
      </div>
    </div>

    <div class="qz-rev-list">
      ${
        filtered.length === 0
          ? `<div class="qz-empty">Tidak ada soal pada kategori filter ini.</div>`
          : filtered.map(item => {
              const qObj = Q[item.idx];
              return `
                <article class="qz-rev-item ${item.ok ? "ok" : "no"}">
                  <div class="qz-rev-top">
                    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                      <span class="m qz-num-pill">Soal ${item.idx + 1}</span>
                      <span class="m qz-cat">${qObj.cat}</span>
                    </div>
                    <span class="qz-rev-status ${item.ok ? "ok" : "no"}">
                      ${item.ok ? "✔ Benar" : "✘ Kurang Tepat"}
                    </span>
                  </div>

                  <p class="qz-rev-q">${qObj.q}</p>

                  <div class="qz-rev-ans-box">
                    <div class="qz-rev-line">
                      <span>Jawaban Anda:</span>
                      <strong class="${item.ok ? "txt-ok" : "txt-no"}">${item.chosen}</strong>
                    </div>
                    ${
                      item.ok
                        ? ""
                        : `<div class="qz-rev-line">
                            <span>Kunci Jawaban:</span>
                            <strong class="txt-ok">${qObj.ans}</strong>
                          </div>`
                    }
                  </div>

                  <p class="qz-rev-exp"><strong>Pembahasan:</strong> ${qObj.exp}</p>
                </article>
              `;
            }).join("")
      }
    </div>

    <div class="qz-actions" style="margin-top:16px">
      <button class="p" id="retry">Ulangi Kuis dari Nomor 1</button>
    </div>
  `;

  z.querySelectorAll(".qz-flt").forEach(btn => {
    btn.onclick = () => {
      reviewFilter = btn.dataset.flt;
      renderQuizReview();
    };
  });

  $("retry").onclick = () => {
    qi = 0;
    sc = 0;
    quizHistory = [];
    reviewFilter = "all";
    rq();
    z.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };
}

function rq() {
  const z = $("qz");
  if (!z) return;

  if (qi >= Q.length) {
    renderQuizReview();
    return;
  }

  const item = Q[qi];
  const progressPct = Math.round(((qi + 1) / Q.length) * 100);
  const letters = ["A", "B", "C", "D"];

  z.innerHTML = `
    <div class="qz-head">
      <div class="qz-title-row">
        <h3 class="qz-title">Kuis Evaluasi</h3>
        <span class="m qz-count">Soal ${qi + 1} / ${Q.length}</span>
      </div>
      <div class="qz-progress-meta">
        <span class="m qz-cat">${item.cat}</span>
      </div>
      <div class="qz-track" aria-hidden="true">
        <div class="qz-fill" style="width:${progressPct}%"></div>
      </div>
    </div>

    <p class="qz-question">${item.q}</p>

    <div class="qz-options">
      ${item.opts
        .map(
          (o, idx) => `
          <button type="button" class="opt" data-opt-idx="${idx}">
            <span class="opt-key m">${letters[idx]}</span>
            <span class="opt-txt">${o}</span>
          </button>`
        )
        .join("")}
    </div>

    <div class="qz-feedback" id="fb" hidden></div>
  `;

  z.querySelectorAll(".opt").forEach(b => {
    b.onclick = () => {
      const chosenTxt = item.opts[+b.dataset.optIdx];
      const ok = chosenTxt === item.ans;
      if (ok) sc++;

      quizHistory.push({
        idx: qi,
        chosen: chosenTxt,
        ok
      });

      z.querySelectorAll(".opt").forEach(o => {
        o.disabled = true;
        const optTxt = item.opts[+o.dataset.optIdx];
        if (optTxt === item.ans) o.classList.add("ok");
      });

      if (!ok) b.classList.add("no");

      const fb = $("fb");
      fb.removeAttribute("hidden");
      fb.className = `qz-feedback ${ok ? "ok" : "no"}`;
      fb.innerHTML = `
        <div>
          <strong>${ok ? "✔ Jawaban Benar!" : "✘ Kurang Tepat."}</strong>
          <span>${item.exp}</span>
        </div>
        <div class="qz-actions">
          <button type="button" class="p" id="nx">
            ${qi + 1 < Q.length ? "Soal Berikutnya →" : "Lihat Hasil & Review →"}
          </button>
        </div>
      `;

      $("nx").onclick = () => {
        qi++;
        rq();
      };
    };
  });
}

rq();

/* =========================================================
   BAGIAN 01: EKSPLORASI 6 DOMAIN PEMANFAATAN TBFO
   ========================================================= */
const ANALOGIES = [
  {
    code: "Compiler",
    name: "Lexer & Parser",
    tag: "DFA & PDA",
    color: "#00524b",
    title: "Kompilator & Interpreter Bahasa Pemrograman",
    desc: "Mengubah kode sumber manusia menjadi instruksi mesin melalui pemecahan token berbasis DFA dan pembentukan pohon sintaksis berbasis Context-Free Grammar.",
    example: "GCC, Clang, V8 JavaScript Engine, dan interpreter Python memeriksa sintaksis ribuan baris kode dalam hitungan milidetik menggunakan kombinasi Lexer DFA dan Parser CFG.",
    smallItem: "100 Baris Kode Sumber",
    smallStep: "±420 token (DFA)",
    smallPct: 16,
    largeItem: "100.000 Baris Kode",
    largeStep: "±420.000 token (O(n))",
    largePct: 72,
    btnCompare: "Uji Skala 100 vs 100.000 Baris",
    btnReset: "Kembali ke 100 Baris"
  },
  {
    code: "Regex",
    name: "Pencarian Teks",
    tag: "Regular Language",
    color: "#15803d",
    title: "Regular Expression & Validasi Pola Data",
    desc: "Mesin pencari pola string yang mengompilasi ekspresi reguler menjadi otomata berhingga untuk validasi input dan pencarian teks massal.",
    example: "Fitur Find & Replace di VS Code, perintah grep di Linux, validasi format email/NIK pada form web, serta ekstraksi log server memakai mesin Regex.",
    smallItem: "Cari Pola di 10 Log",
    smallStep: "10 lintasan karakter",
    smallPct: 12,
    largeItem: "Cari Pola di 1 Juta Log",
    largeStep: "1 lintasan linear O(n)",
    largePct: 64,
    btnCompare: "Bandingkan 10 vs 1 Juta Baris Log",
    btnReset: "Kembali ke 10 Log"
  },
  {
    code: "FSM",
    name: "Kontrol Sistem",
    tag: "State-Driven",
    color: "#006399",
    title: "Finite State Machine pada Protokol & Perangkat",
    desc: "Memodelkan perilaku sistem dengan daftar kondisi (state) terbatas dan peristiwa pemicu perpindahan yang terdefinisi jelas.",
    example: "Protokol jaringan TCP/IP, alur pembayaran e-commerce, lampu lalu lintas cerdas, mesin ATM, dan perilaku karakter AI dalam gim (XState, Unity Animator).",
    smallItem: "Alur Transaksi Normal",
    smallStep: "5 transisi valid (δ)",
    smallPct: 24,
    largeItem: "Percobaan Lompat Status",
    largeStep: "0 celah (otomatis ditolak)",
    largePct: 24,
    btnCompare: "Simulasikan Percobaan Status Ilegal",
    btnReset: "Kembali ke Alur Normal"
  },
  {
    code: "Parsing",
    name: "JSON & SQL",
    tag: "Context-Free",
    color: "#0369a1",
    title: "Pengurai Format Data Terstruktur & Kueri",
    desc: "Membaca format pertukaran data bersarang dan mengevaluasi prioritas operator matematika maupun perintah basis data.",
    example: "Setiap respons REST API berformat JSON, file konfigurasi YAML, dokumen HTML/XML, serta kueri SQL diproses oleh parser berbasis tata bahasa bebas konteks.",
    smallItem: "Objek JSON 2 Tingkat",
    smallStep: "2 frame stack PDA",
    smallPct: 18,
    largeItem: "Objek JSON 50 Tingkat",
    largeStep: "50 frame stack PDA",
    largePct: 78,
    btnCompare: "Bandingkan Sarang 2 vs 50 Tingkat",
    btnReset: "Kembali ke 2 Tingkat"
  },
  {
    code: "Security",
    name: "IDS & LangSec",
    tag: "Aho-Corasick",
    color: "#b45309",
    title: "Deteksi Intrusi Jaringan & Keamanan Bahasa",
    desc: "Memindai ribuan tanda tangan serangan siber secara paralel sekaligus mencegah celah injeksi melalui validasi grammar ketat.",
    example: "Sistem keamanan jaringan Snort dan Suricata memakai otomata Aho-Corasick untuk mendeteksi paket berbahaya secara real-time tanpa memperlambat jaringan.",
    smallItem: "10 Pola Ancaman",
    smallStep: "1 lintasan paket O(n)",
    smallPct: 20,
    largeItem: "10.000 Pola Ancaman",
    largeStep: "Tetap 1 lintasan O(n)",
    largePct: 26,
    btnCompare: "Bandingkan 10 vs 10.000 Signature",
    btnReset: "Kembali ke 10 Signature"
  },
  {
    code: "NLP & Bio",
    name: "Morfologi & DNA",
    tag: "FST & Alfabet",
    color: "#95002a",
    title: "Pemrosesan Bahasa Alami & Bioinformatika",
    desc: "Mengupas struktur imbuhan kata bahasa manusia menggunakan Finite-State Transducer serta mencari motif gen pada untai DNA.",
    example: "Mesin pencari dokumen bahasa Indonesia memakai FST untuk mengubah 'mempertanggungjawabkan' menjadi 'tanggung jawab', sementara bioinformatika memindai alfabet {A,C,G,T}.",
    smallItem: "1 Kata Berimbuhan",
    smallStep: "1 transduksi FST",
    smallPct: 15,
    largeItem: "50.000 Dokumen Teks",
    largeStep: "50.000 transduksi cepat",
    largePct: 85,
    btnCompare: "Uji 1 Kata vs 50.000 Dokumen",
    btnReset: "Kembali ke 1 Kata"
  }
];

let anIdx = 0;
const anStates = ANALOGIES.map(() => false);
const anBoxEl = $("analogy-box");
const anTabsEl = $("an-tabs");
const anCardEl = $("an-card");

if (anBoxEl && anTabsEl && anCardEl) {
  anTabsEl.innerHTML = ANALOGIES.map(
    (item, i) => `
      <button type="button" class="an-tab" role="tab" aria-selected="${i === 0}" data-idx="${i}">
        <b class="m">${item.code}</b>
        <span>${item.name}</span>
      </button>
    `
  ).join("");

  function renderAnalogy() {
    const item = ANALOGIES[anIdx];
    const isLarge = anStates[anIdx];
    anBoxEl.style.setProperty("--tab-c", item.color);

    [...anTabsEl.children].forEach((btn, i) => {
      btn.setAttribute("aria-selected", i === anIdx);
    });

    anCardEl.innerHTML = `
      <div class="an-grid">
        <div class="an-info">
          <div class="an-top">
            <span class="an-badge m">${item.code}</span>
            <span class="an-tag">${item.tag}</span>
          </div>
          <h3 class="an-title">${item.title}</h3>
          <p class="an-sub">Mekanisme TBFO:</p>
          <p class="an-desc">${item.desc}</p>

          <div class="an-example">
            <strong>Implementasi Nyata:</strong>
            <p>${item.example}</p>
          </div>
        </div>

        <div class="an-sim">
          <div class="an-sim-head">
            <b>Simulasi Beban Kerja</b>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
              <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
            </svg>
          </div>

          <div class="an-meter">
            <div class="an-meter-row">
              <span>${isLarge ? item.largeItem : item.smallItem}</span>
              <b class="m">${isLarge ? item.largeStep : item.smallStep}</b>
            </div>
            <div class="an-bar-track">
              <div class="an-bar-fill" style="width: ${isLarge ? item.largePct : item.smallPct}%;"></div>
            </div>
          </div>

          <button type="button" class="an-btn" id="an-toggle">
            <span>${isLarge ? "↺" : "▷"}</span>
            <span>${isLarge ? item.btnReset : item.btnCompare}</span>
          </button>
        </div>
      </div>
    `;

    $("an-toggle").onclick = () => {
      anStates[anIdx] = !anStates[anIdx];
      renderAnalogy();
    };
  }

  anTabsEl.onclick = e => {
    const btn = e.target.closest(".an-tab");
    if (!btn) return;
    anIdx = +btn.dataset.idx;
    renderAnalogy();
  };

  renderAnalogy();
}

/* =========================================================
   BAGIAN 02: LAB INTERAKTIF COMPILER, REGEX & TOKENISASI
   ========================================================= */
// 1. Pembanding Regular (DFA) vs Context-Free (PDA) (Tahap 2)
["loop-btn-seq", "loop-btn-nest"].forEach(id => {
  const btn = $(id);
  if (!btn) return;
  btn.onclick = () => {
    $("loop-btn-seq").classList.toggle("active", id === "loop-btn-seq");
    $("loop-btn-nest").classList.toggle("active", id === "loop-btn-nest");
  };
});

// 2. Tahapan Kompilasi Pola Regex -> ε-NFA -> DFA (Tahap 4)
const SIMPLIFY_STEPS = [
  { label: "Tahap Kompilasi Pola:", formula: "Regex: ^[a-z_][a-z0-9_]*$", btn: "Konversi ke ε-NFA" },
  { label: "Konstruksi Thompson:", formula: "ε-NFA (8 state + transisi ε)", btn: "Subset Construction" },
  { label: "DFA Minimal Siap Pakai:", formula: "DFA (3 state · Scan O(n))", btn: "Ulangi dari Awal" }
];
let simplifyIdx = 0;
const simplifyBtn = $("simplify-btn");

if (simplifyBtn) {
  simplifyBtn.onclick = () => {
    simplifyIdx = (simplifyIdx + 1) % SIMPLIFY_STEPS.length;
    const s = SIMPLIFY_STEPS[simplifyIdx];
    $("simplify-stage-label").textContent = s.label;
    $("simplify-formula").textContent = s.formula;
    simplifyBtn.textContent = s.btn;
  };
}

// 3. Sorot Baris Token pada lexer_stream.c
const partList = $("m-part-list");
let activeCodeGrp = "";

if (partList) {
  partList.onclick = e => {
    const btn = e.target.closest(".m-part-btn");
    if (!btn) return;

    const grp = btn.dataset.grp;
    activeCodeGrp = activeCodeGrp === grp ? "" : grp;

    partList.querySelectorAll(".m-part-btn").forEach(b => {
      b.classList.toggle("active", b.dataset.grp === activeCodeGrp);
    });

    document.querySelectorAll(".m-code-line[data-grp]").forEach(line => {
      line.classList.remove("hl-const", "hl-single", "hl-nested");
      if (activeCodeGrp && line.dataset.grp === activeCodeGrp) {
        line.classList.add("hl-" + activeCodeGrp);
      }
    });
  };
}

// 4. Perbandingan Performa Backtracking NFA vs Transisi DFA
const proofBtns = $("proof-btns");
if (proofBtns) {
  proofBtns.onclick = e => {
    const btn = e.target.closest("button[data-n]");
    if (!btn) return;

    const n = +btn.dataset.n;
    const n2 = n * n;
    const rest = n;

    proofBtns.querySelectorAll("button").forEach(b => b.classList.toggle("active", b === btn));
    $("proof-n2").textContent = n2.toLocaleString("id-ID");
    $("proof-rest").textContent = rest.toLocaleString("id-ID");
    $("proof-caption").innerHTML = `Pada file kode sepanjang <b class="m">n = ${n.toLocaleString("id-ID")}</b> karakter, mesin <b>DFA</b> selalu selesai tepat dalam <b class="m">${rest.toLocaleString("id-ID")}</b> transisi tanpa pernah mundur, sedangkan mesin Regex berbasis <i>backtracking</i> yang rentan ReDoS dapat melonjak hingga <b class="m">${n2.toLocaleString("id-ID")}</b> langkah.`;
  };
}

// 5. Pengalih Skala Kebutuhan Memori Mesin DFA vs Parser AST
const spaceToggle = $("space-toggle");
if (spaceToggle) {
  spaceToggle.onclick = e => {
    const btn = e.target.closest("button[data-scale]");
    if (!btn) return;

    const scale = +btn.dataset.scale;
    spaceToggle.querySelectorAll("button").forEach(b => b.classList.toggle("active", b === btn));
    $("space-o1-val").textContent = "1 state (Tetap)";
    $("space-on-val").textContent = scale === 10 ? "10 level" : "10.000.000 level!";
  };
}

function isDarkMode() {
  const explicit = document.documentElement.getAttribute("data-theme");
  if (explicit === "dark") return true;
  if (explicit === "light") return false;
  return matchMedia("(prefers-color-scheme: dark)").matches;
}

const TIER_COLORS = {
  light: ["#00524b", "#15803d", "#006399", "#0369a1", "#b45309", "#95002a"],
  dark:  ["#82d5ca", "#4ade80", "#94ccff", "#60a5fa", "#fbbf24", "#ffb2b7"]
};

function syncAnalogyColors() {
  const palette = isDarkMode() ? TIER_COLORS.dark : TIER_COLORS.light;
  ANALOGIES.forEach((item, idx) => {
    item.color = palette[idx] || item.color;
  });
  const activeTab = anTabsEl && anTabsEl.querySelector('.an-tab[aria-selected="true"]');
  if (activeTab) activeTab.click();
}

syncAnalogyColors();

/* Highlight Tombol Navigasi Sesuai Section yang Dikunjungi */
(() => {
  const navLinks = Array.from(document.querySelectorAll('nav a[href^="#"]'));
  const sections = navLinks
    .map(link => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (!navLinks.length || !sections.length) return;

  function setActiveNav(id) {
    navLinks.forEach(link => {
      const isMatch = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("active", isMatch);
      if (isMatch) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function updateActiveOnScroll() {
    const headerH = document.querySelector("header")?.offsetHeight || 64;
    const scrollPos = window.scrollY + headerH + 90;

    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 12;
    if (atBottom) {
      setActiveNav(sections[sections.length - 1].id);
      return;
    }

    let currentId = sections[0].id;
    for (const sec of sections) {
      if (sec.offsetTop <= scrollPos) {
        currentId = sec.id;
      }
    }
    setActiveNav(currentId);
  }

  navLinks.forEach(link => {
    link.addEventListener("click", () => {
      const targetId = link.getAttribute("href").slice(1);
      setActiveNav(targetId);
    });
  });

  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateActiveOnScroll();
          ticking = false;
        });
        ticking = true;
      }
    },
    { passive: true }
  );

  window.addEventListener("resize", updateActiveOnScroll);
  updateActiveOnScroll();
})();

/* Bar Progres Scroll di Bagian Bawah Navbar */
(() => {
  const header = document.querySelector("header");
  if (!header) return;

  const track = document.createElement("div");
  track.className = "nav-progress";
  track.setAttribute("aria-hidden", "true");

  const bar = document.createElement("div");
  bar.className = "nav-progress-bar";
  track.appendChild(bar);
  header.appendChild(track);

  function updateProgressBar() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    const pct =
      docHeight > 0
        ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100))
        : 0;
    bar.style.width = `${pct.toFixed(2)}%`;
  }

  let ticking = false;
  function onScrollOrResize() {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        updateProgressBar();
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener("scroll", onScrollOrResize, { passive: true });
  window.addEventListener("resize", onScrollOrResize, { passive: true });

  if ("ResizeObserver" in window) {
    new ResizeObserver(onScrollOrResize).observe(document.body);
  }

  updateProgressBar();
})();