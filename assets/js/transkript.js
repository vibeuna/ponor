/* Prepoznavanje govora na /transkript/ — TinyASR (WASM) u pregledniku. */

(() => {
  "use strict";

  const MODEL_FILE = "bg-sr-hr-bs-sl-mk.tzf";
  const MODEL_MB = 35.8;
  const BASE = "/assets/tinyasr/models/";
  const WASM_DIR = "/assets/tinyasr/wasm/";
  const CACHE_NAME = "ponor-tinyasr-v1";
  const LANG_LABELS = { bs: "Bosanski", hr: "Hrvatski", sr_latn: "Srpski (latinica)" };

  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

  const THREADS_SRC = `
let MEM, H = 0, ctl, runTask;
const mem = () => new Uint8Array(MEM.buffer);
function str(p) { if (!p) return null; const m = mem(); let e = p; while (m[e]) e++; return new TextDecoder().decode(m.slice(p, e)); }
const SPIN = 2000;
function parallel_for(n, task, ctx) {
  ctl[1] = n; ctl[4] = task; ctl[5] = ctx; Atomics.store(ctl, 2, 0); Atomics.store(ctl, 3, 0);
  Atomics.add(ctl, 0, 1); Atomics.notify(ctl, 0);
  for (;;) { const i = Atomics.add(ctl, 2, 1); if (i >= n) break; runTask(task, ctx, i); }
  for (let k = 0, done; (done = Atomics.load(ctl, 3)) < H; k++) if (k > SPIN) Atomics.wait(ctl, 3, done, 1);
}
async function instantiate(m, name) {
  const now = () => performance.now() / 1000;
  if (m.mt && m.threads > 1 && self.crossOriginIsolated && typeof SharedArrayBuffer === "function") {
    const helpers = [];
    let src, timeout;
    try {
      MEM = new WebAssembly.Memory({ initial: 1024, maximum: 16384, shared: true });
      ctl = new Int32Array(new SharedArrayBuffer(64));
      const mod = new WebAssembly.Module(m.mt);
      const ex = new WebAssembly.Instance(mod, { env: { memory: MEM, now, parallel_for } }).exports;
      runTask = ex[name + "_web_task"];
      if (!runTask) throw new Error("not a threaded build");
      const STACK = 1 << 20, alloc = ex[name + "_alloc"];
      src = URL.createObjectURL(new Blob([m.helper], { type: "text/javascript" }));
      await new Promise((resolve, reject) => {
        let up = 0;
        timeout = setTimeout(() => reject(new Error("helper startup timed out")), 10000);
        for (let k = 1; k < m.threads; k++) {
          const w = new Worker(src);
          helpers.push(w);
          w.onerror = w.onmessageerror = e => { e.preventDefault(); reject(e); };
          w.onmessage = () => { if (++up === m.threads - 1) resolve(); };
          w.postMessage({ mod, name, memory: MEM, ctl, top: alloc(STACK) + STACK, tls: alloc(ex.__tls_size.value), spin: SPIN });
        }
      });
      H = helpers.length;
      for (const w of helpers) w.onerror = w.onmessageerror = w.onmessage = null;
      return ex;
    } catch (err) {
      helpers.forEach(w => w.terminate());
      runTask = null;
      console.warn(name + ": using one thread", err);
    } finally {
      clearTimeout(timeout);
      if (src) URL.revokeObjectURL(src);
    }
  }
  const ex = new WebAssembly.Instance(new WebAssembly.Module(m.wasm), { env: { now } }).exports;
  MEM = ex.memory;
  return ex;
}
`;

  const WORKER_SRC = `
let x = null;
const models = {};
const BEAM = 1;
let S = 0, M = 0;
function put(b) { const p = x.tinyasr_alloc(b.length); mem().set(b, p); return [p, b.length]; }
function cstr(s) { return put(new TextEncoder().encode(s + "\\0")); }
function free([p, n]) { x.tinyasr_dealloc(p, n); }
function withPcm(a, f) {
  const p = x.tinyasr_alloc(a.length * 4);
  new Float32Array(MEM.buffer, p, a.length).set(a);
  try { return f(p); } finally { x.tinyasr_dealloc(p, a.length * 4); }
}
let vad = null, para = null;

function load(file, buf) {
  if (models[file]) return;
  const a = put(new Uint8Array(buf)), v = put(vad), err = x.tinyasr_alloc(256);
  const m = x.tinyasr_load(a[0], a[1], v[0], v[1], err, 256);
  free(a); free(v);
  const e = str(err); x.tinyasr_dealloc(err, 256);
  if (!m) throw new Error(e || "could not load " + file);
  if (para) {
    const pb = put(para), pe = x.tinyasr_alloc(256);
    x.tinyasr_set_para(m, pb[0], pb[1], pe, 256);
    free(pb); x.tinyasr_dealloc(pe, 256);
  }
  if (H) x.tinyasr_set_parallel_for(m, x.tinyasr_web_parallel_for(), 0, H + 1);
  models[file] = m;
}
function create(make, lang) {
  const l = cstr(lang || ""), err = x.tinyasr_alloc(512);
  mem()[err] = 0;
  const p = make(l[0], err, 512), e = str(err);
  free(l); x.tinyasr_dealloc(err, 512);
  if (!p) throw new Error(e || "could not start recognition");
  return p;
}
const newSession = lang => create((l, err, n) => x.tinyasr_session_new(M, l, x.tinyasr_clock(), BEAM, 0, err, n), lang);
function stop() {
  if (!S) return;
  postMessage({ type: "events", ev: JSON.parse(str(x.tinyasr_session_finish(S))) });
  x.tinyasr_session_free(S); S = 0;
}

onmessage = async ev => {
  const m = ev.data;
  try {
    if (m.type === "init") {
      vad = new Uint8Array(m.vad);
      para = m.para ? new Uint8Array(m.para) : null;
      x = await instantiate(m, "tinyasr");
      postMessage({ type: "ready", threads: H + 1 });
    } else if (m.type === "model") {
      const t = performance.now();
      load(m.file, m.buf);
      postMessage({ type: "loaded", file: m.file, ms: performance.now() - t });
    } else if (m.type === "start") {
      stop();
      M = models[m.file];
      S = newSession(m.lang);
    } else if (m.type === "audio") {
      if (S) postMessage({ type: "events", ev: JSON.parse(str(withPcm(m.x, p => x.tinyasr_session_push(S, p, m.x.length)))) });
    } else if (m.type === "stop") {
      stop(); postMessage({ type: "stopped" });
    } else if (m.type === "file") {
      stop();
      const t = performance.now();
      const totalSec = m.x.length / 16000;
      const f = create((l, err, n) => x.tinyasr_file_new(models[m.file], l, BEAM, err, n), m.lang);
      const drain = () => {
        for (let r; (r = x.tinyasr_file_next(f));) {
          postMessage({ type: "events", ev: [{ type: "commit", words: JSON.parse(str(r)) }] });
          postMessage({ type: "progress", done: totalSec > 0 ? Math.min(1, x.tinyasr_file_position(f) / totalSec) : 1 });
        }
      };
      for (let off = 0; off < m.x.length; off += 80000) {
        const ch = m.x.subarray(off, Math.min(off + 80000, m.x.length));
        withPcm(ch, p => x.tinyasr_file_push(f, p, ch.length));
        drain();
      }
      x.tinyasr_file_finish(f);
      drain();
      x.tinyasr_file_free(f);
      postMessage({ type: "filedone", rtf: (performance.now() - t) / 1000 / totalSec });
    }
  } catch (err) { postMessage({ type: "error", text: String(err && err.stack || err) }); }
};
`;

  const HELPER_SRC = `
onmessage = ev => {
  const w = ev.data;
  const e = new WebAssembly.Instance(w.mod, { env: { memory: w.memory, now: () => performance.now() / 1000, parallel_for: () => { throw new Error("nested parallel step"); } } }).exports;
  e.__stack_pointer.value = w.top; e.__wasm_init_tls(w.tls);
  postMessage("up");
  const ctl = w.ctl, runTask = e[w.name + "_web_task"]; let seen = 0;
  for (;;) {
    for (let k = 0; Atomics.load(ctl, 0) === seen; k++) if (k > w.spin) Atomics.wait(ctl, 0, seen);
    seen = Atomics.load(ctl, 0);
    const n = ctl[1], task = ctl[4], ctx = ctl[5];
    for (;;) { const i = Atomics.add(ctl, 2, 1); if (i >= n) break; runTask(task, ctx, i); }
    Atomics.add(ctl, 3, 1); Atomics.notify(ctl, 3);
  }
};
`;

  let worker, ready = false, modelLoaded = false, loadPromise = null, loadResolve = null;
  let recording = null, recAudio = [], fileMode = false;
  let paras = [[]], openW = [], tail = [];
  let showTimestamps = false;

  const statusEl = () => $("trx-status");
  const setStatus = html => { const el = statusEl(); if (el) el.innerHTML = html; };

  function wordsToPlain(paragraphs, withTs) {
    const lines = [];
    for (const p of paragraphs) {
      if (!p.length) continue;
      let line = "";
      if (withTs && p[0] && typeof p[0].start === "number") {
        const s = p[0].start;
        const mm = Math.floor(s / 60);
        const ss = Math.floor(s % 60).toString().padStart(2, "0");
        line += `[${mm}:${ss}] `;
      }
      line += p.map((w, i) => (i && !w.join ? " " : "") + w.text).join("");
      lines.push(line);
    }
    return lines.join("\n\n").trim();
  }

  function getAllParagraphs() {
    const cur = [...paras];
    if (openW.length || tail.length) {
      const extra = [...openW, ...tail];
      if (extra.length) cur[cur.length - 1] = [...(cur[cur.length - 1] || []), ...extra];
    }
    return cur;
  }

  function updateActions() {
    const text = wordsToPlain(getAllParagraphs(), false);
    const has = text.length > 0;
    $("trx-copy").disabled = !has;
    $("trx-dl").disabled = !has;
  }

  async function gunzip(buf) {
    const b = new Uint8Array(buf, 0, Math.min(2, buf.byteLength));
    if (b[0] !== 0x1f || b[1] !== 0x8b) return buf;
    return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  }

  async function cachedFetch(url) {
    try {
      const cache = await caches.open(CACHE_NAME);
      const hit = await cache.match(url);
      if (hit) return hit;
      const res = await fetch(url);
      if (res.ok) await cache.put(url, res.clone());
      return res;
    } catch {
      return fetch(url);
    }
  }

  async function fetchModelFile(name) {
    const r = await cachedFetch(BASE + name + ".gz");
    if (r.ok) return r;
    const plain = await cachedFetch(BASE + name);
    if (!plain.ok) throw new Error(`${name}: ${plain.status}`);
    return plain;
  }

  const pick = name =>
    cachedFetch(WASM_DIR + name + "-relaxed.wasm")
      .then(r => (r.ok ? r.arrayBuffer() : Promise.reject()))
      .catch(() => null)
      .then(b => (b && WebAssembly.validate(b) ? b : cachedFetch(WASM_DIR + name + ".wasm").then(r => r.arrayBuffer())));

  const threads = self.crossOriginIsolated && typeof SharedArrayBuffer === "function"
    ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;

  function engineWorker() {
    const src = URL.createObjectURL(new Blob([THREADS_SRC, WORKER_SRC], { type: "text/javascript" }));
    const w = new Worker(src);
    const release = () => URL.revokeObjectURL(src);
    w.addEventListener("message", release, { once: true });
    w.addEventListener("error", release, { once: true });
    return w;
  }

  function spans(ws) {
    return ws.map((w, i) => {
      if (w.text === "\n" || w.text === "\n\n") return w.text;
      const ts = showTimestamps && i === 0 && typeof w.start === "number"
        ? `<span class="trx-ts">[${Math.floor(w.start / 60)}:${String(Math.floor(w.start % 60)).padStart(2, "0")}]</span> `
        : "";
      return (i && !w.join ? " " : "") + ts + esc(w.text);
    }).join("");
  }

  const frozenEl = () => $("trx-frozen");
  const openEl = () => $("trx-open");
  const tailEl = () => $("trx-tail");

  function renderFrozen() {
    const el = frozenEl();
    if (!el) return;
    el.innerHTML = paras.map(p => (p.length ? spans(p) : null)).filter(Boolean).join("\n\n");
  }

  function showTranscript() {
    const out = $("trx-out");
    if (!out) return;
    const has = paras.some(p => p.length) || openW.length || tail.length;
    const empty = $("trx-empty");
    if (!has) {
      if (empty) empty.hidden = false;
      frozenEl().innerHTML = "";
      openEl().innerHTML = "";
      tailEl().innerHTML = "";
      updateActions();
      return;
    }
    if (empty) empty.hidden = true;
    openEl().innerHTML = (paras.some(p => p.length) && openW.length && !openW[0].join ? " " : "") + spans(openW);
    tailEl().innerHTML = tail.length
      ? ((paras.some(p => p.length) || openW.length) && !tail[0].join ? " " : "") + spans(tail)
      : "";
    renderFrozen();
    updateActions();
  }

  function clearText() {
    if (recording?.rec) recording.rec.cleared = true;
    paras = [[]];
    openW = [];
    tail = [];
    showTranscript();
  }

  function onWorker(ev) {
    const m = ev.data;
    if (m.type === "ready") {
      ready = true;
      enableControls(true);
      const thr = m.threads > 1 ? ` (${m.threads} niti)` : "";
      setStatus(`Spremno${thr}. Model se preuzima pri prvom korištenju (oko ${MODEL_MB} MB, samo jednom).`);
      $("trx-fallback").hidden = true;
    } else if (m.type === "loaded") {
      modelLoaded = true;
      $("trx-dlbar").hidden = true;
      if (loadResolve) { loadResolve(); loadResolve = null; }
    } else if (m.type === "error") {
      setStatus("Greška: " + esc(m.text));
      busy(false);
    } else if (m.type === "events") {
      for (const e of m.ev) {
        if (e.type === "commit") {
          paras[paras.length - 1].push(...e.words);
          openW = [];
          tail = [];
        } else if (e.type === "replace") {
          const cur = paras[paras.length - 1];
          cur.splice(0, cur.length, ...e.words);
          openW = [];
          tail = [];
        } else if (e.type === "partial") {
          openW = e.open;
          tail = e.tail;
        }
      }
      showTranscript();
    } else if (m.type === "progress") {
      setStatus(`Prepisujem… <progress value="${m.done}" max="1"></progress> ${(100 * m.done).toFixed(0)}%`);
    } else if (m.type === "filedone") {
      const spd = m.rtf > 0 ? (1 / m.rtf).toFixed(1) : "—";
      setStatus(`Gotovo. Brzina na ovom uređaju: otprilike ${spd}× stvarnog vremena.`);
      busy(false);
    }
  }

  function enableControls(on) {
    ["trx-mic", "trx-file", "trx-lang", "trx-clear"].forEach(id => { const el = $(id); if (el) el.disabled = !on; });
  }

  function busy(b) {
    ["trx-mic", "trx-file", "trx-lang"].forEach(id => { const el = $(id); if (el) el.disabled = b || !ready; });
  }

  function selectedLang() {
    return $("trx-lang")?.value || "bs";
  }

  function ensureModel() {
    if (modelLoaded) return Promise.resolve();
    if (loadPromise) return loadPromise;
    const bar = $("trx-dlbar");
    bar.hidden = false;
    const show = (a, b) => {
      bar.innerHTML = `Preuzimam jezički model… <progress value="${a}" max="${b || 1}"></progress> ${(a / 1e6).toFixed(1)} / ${(b / 1e6).toFixed(1)} MB`;
    };
    loadPromise = (async () => {
      const r = await fetchModelFile(MODEL_FILE);
      const total = +r.headers.get("content-length") || MODEL_MB * 1e6;
      const rd = r.body.getReader();
      const parts = [];
      let got = 0;
      show(0, total);
      for (;;) {
        const { done, value } = await rd.read();
        if (done) break;
        parts.push(value);
        got += value.length;
        show(got, total);
      }
      bar.innerHTML = "Učitavam model u memoriju…";
      const buf = await gunzip(await new Blob(parts).arrayBuffer());
      await new Promise((resolve, reject) => {
        loadResolve = resolve;
        try {
          worker.postMessage({ type: "model", file: MODEL_FILE, buf }, [buf]);
        } catch (e) {
          loadResolve = null;
          reject(e);
        }
      });
    })().catch(err => {
      loadPromise = null;
      bar.innerHTML = `Preuzimanje nije uspjelo: ${esc(err.message)}`;
      throw err;
    });
    return loadPromise;
  }

  async function openMic(raw, onChunk) {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: raw ? { echoCancellation: false, noiseSuppression: false, autoGainControl: false } : true,
    });
    const ctx = new AudioContext();
    const proc = `class P extends AudioWorkletProcessor{constructor(){super();this.r=sampleRate/16000;this.t=0;this.p=0;this.q=0;this.o=[]}
process(i){const c=i[0][0];if(!c)return true;const r=this.r,n=c.length,x=new Float32Array(n);
for(let j=0;j<n;j++){const a=j>0?c[j-1]:this.p,b=c[j],d=j+1<n?c[j+1]:c[j];x[j]=r>=2?(a+b+d)/3:b}
let t=this.t;while(t<n-1){const k=Math.floor(t),f=t-k,a=k<0?this.q:x[k];this.o.push(a+(x[k+1]-a)*f);t+=r}
this.t=t-n;this.p=c[n-1];this.q=x[n-1];
if(this.o.length>=640){const o=Float32Array.from(this.o);this.o=[];this.port.postMessage(o,[o.buffer])}return true}}
registerProcessor("p",P)`;
    await ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([proc], { type: "text/javascript" })));
    const src = ctx.createMediaStreamSource(stream);
    const node = new AudioWorkletNode(ctx, "p");
    node.port.onmessage = ev => onChunk(ev.data);
    src.connect(node);
    if (ctx.state === "suspended") await ctx.resume();
    return { stream, ctx };
  }

  function closeMic(m) {
    m.stream.getTracks().forEach(t => t.stop());
    m.ctx.close();
  }

  function newPara() {
    if (paras[paras.length - 1].length) paras.push([]);
  }

  async function startMic() {
    if (!ready) return;
    fileMode = false;
    busy(true);
    try {
      await ensureModel();
      recAudio = [];
      newPara();
      const rec = { cleared: false };
      let peak = 0, heard = 0, raw = true;
      const onChunk = x => {
        for (const v of x) peak = Math.max(peak, Math.abs(v));
        heard += x.length;
        if (heard >= 2 * 16000 && peak < 0.001 && recording) {
          if (raw) {
            raw = false;
            heard = 0;
            closeMic(recording);
            openMic(false, onChunk).then(m => { if (recording) Object.assign(recording, m); else closeMic(m); })
              .catch(err => setStatus("Mikrofon: " + esc(err.message)));
          } else if (heard < 2 * 16000 + x.length) {
            setStatus("Sa mikrofona ne stiže zvuk. Provjerite je li uključen i odabran pravi ulaz.");
          }
        }
        recAudio.push(x.slice());
        worker.postMessage({ type: "audio", x }, [x.buffer]);
      };
      const mic = await openMic(true, onChunk);
      recording = { ...mic, rec };
      worker.postMessage({ type: "start", file: MODEL_FILE, lang: selectedLang() });
      $("trx-mic").textContent = "Zaustavi snimanje";
      $("trx-mic").classList.add("trx-mic-on");
      $("trx-mic").disabled = false;
      setStatus("Snimam… Govorite normalno, blizu mikrofona.");
    } catch (err) {
      busy(false);
      setStatus("Mikrofon: " + esc(err.message));
    }
  }

  function stopMic() {
    if (!recording) return;
    closeMic(recording);
    recording = null;
    worker.postMessage({ type: "stop" });
    $("trx-mic").textContent = "Snimi govor";
    $("trx-mic").classList.remove("trx-mic-on");
    busy(false);
    setStatus("Snimanje zaustavljeno.");
  }

  async function transcribeFile(f) {
    if (!ready) return;
    if (recording) stopMic();
    fileMode = true;
    clearText();
    busy(true);
    try {
      setStatus(`Dekodiram „${esc(f.name)}”…`);
      const tmp = new AudioContext();
      const dec = await tmp.decodeAudioData(await f.arrayBuffer());
      tmp.close();
      const off = new OfflineAudioContext(1, Math.ceil(dec.duration * 16000), 16000);
      const s = off.createBufferSource();
      s.buffer = dec;
      s.connect(off.destination);
      s.start();
      const x = (await off.startRendering()).getChannelData(0).slice();
      await ensureModel();
      setStatus("Prepisujem…");
      worker.postMessage({ type: "file", file: MODEL_FILE, x, lang: selectedLang() }, [x.buffer]);
    } catch (err) {
      busy(false);
      setStatus("Datoteka se nije mogla obraditi: " + esc(err.message));
    }
  }

  function showUnsupported(reason) {
    const box = $("trx-unsupported");
    const main = $("trx-app");
    if (box) {
      box.hidden = false;
      $("trx-unsupported-reason").textContent = reason;
    }
    if (main) main.hidden = true;
  }

  async function boot() {
    const missing = [];
    if (typeof WebAssembly === "undefined") missing.push("WebAssembly");
    if (typeof DecompressionStream === "undefined") missing.push("Dekompresija gzip (DecompressionStream)");
    if (missing.length) {
      showUnsupported("Nedostaje: " + missing.join(", ") + ".");
      $("trx-fallback").hidden = true;
      return;
    }

    if (!window.isSecureContext) {
      showUnsupported("Za mikrofon i modele treba sigurna veza (HTTPS ili localhost).");
      $("trx-fallback").hidden = true;
      return;
    }

    try {
      const [wasm, vad, para, mt] = await Promise.all([
        pick("tinyasr"),
        fetchModelFile("silero_vad.onnx").then(r => r.arrayBuffer()).then(gunzip),
        fetchModelFile("tinypar.tpar").then(r => r.arrayBuffer()).then(gunzip).catch(() => null),
        threads > 1 ? pick("tinyasr-mt").catch(() => null) : null,
      ]);
      worker = engineWorker();
      worker.onmessage = onWorker;
      worker.postMessage(
        { type: "init", wasm, vad, para, mt, threads, helper: HELPER_SRC },
        [wasm, vad].concat(para ? [para] : []).concat(mt ? [mt] : [])
      );
    } catch (err) {
      setStatus("Pokretanje nije uspjelo: " + esc(err.message));
    }
  }

  function registerCoiSw() {
    // Lokalni poslužitelj ne šalje COOP/COEP; radni servis tu samo otežava razvoj i jedna nit je dovoljna.
    if (location.hostname === "localhost" || location.hostname === "127.0.0.1") return;
    if (self.crossOriginIsolated || !window.isSecureContext || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/transkript/sw.js", { scope: "/transkript/" })
      .then(() => navigator.serviceWorker.ready)
      .then(() => {
        let tried = false;
        try {
          tried = sessionStorage.getItem("ponor.transkript.coi") === "1";
          sessionStorage.setItem("ponor.transkript.coi", "1");
        } catch { /* ignore */ }
        if (!tried) location.reload();
      })
      .catch(err => console.warn("service worker:", err));
  }

  function bindUi() {
    $("trx-mic")?.addEventListener("click", () => (recording ? stopMic() : startMic()));
    $("trx-file")?.addEventListener("change", () => {
      const f = $("trx-file").files?.[0];
      if (f) transcribeFile(f);
    });
    $("trx-clear")?.addEventListener("click", clearText);
    $("trx-ts-toggle")?.addEventListener("change", () => {
      showTimestamps = $("trx-ts-toggle").checked;
      showTranscript();
    });
    $("trx-copy")?.addEventListener("click", async () => {
      const text = wordsToPlain(getAllParagraphs(), $("trx-ts-toggle")?.checked);
      try {
        await navigator.clipboard.writeText(text);
        setStatus("Prepis je kopiran u međuspremnik.");
      } catch {
        setStatus("Kopiranje nije uspjelo. Označite tekst ručno.");
      }
    });
    $("trx-dl")?.addEventListener("click", () => {
      const text = wordsToPlain(getAllParagraphs(), $("trx-ts-toggle")?.checked);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
      a.download = "ponor-transkript.txt";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      setStatus("Preuzeta datoteka ponor-transkript.txt.");
    });

    document.addEventListener("dragover", ev => ev.preventDefault());
    document.addEventListener("drop", ev => {
      ev.preventDefault();
      const f = ev.dataTransfer?.files?.[0];
      if (f && (f.type.startsWith("audio/") || f.type.startsWith("video/"))) transcribeFile(f);
    });

    // jezik u localStorage
    const langSel = $("trx-lang");
    if (langSel) {
      try {
        const saved = localStorage.getItem("ponor.transkript.lang");
        if (saved && LANG_LABELS[saved]) langSel.value = saved;
      } catch { /* ignore */ }
      langSel.addEventListener("change", () => {
        try { localStorage.setItem("ponor.transkript.lang", langSel.value); } catch { /* ignore */ }
      });
    }
  }

  registerCoiSw();
  bindUi();
  boot();
})();