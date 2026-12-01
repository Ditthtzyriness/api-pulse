const methodEl = document.getElementById("method");
const urlEl = document.getElementById("urlInput");
const headersEl = document.getElementById("headersInput");
const bodyEl = document.getElementById("bodyInput");
const resSection = document.getElementById("responseSection");
const statusBadge = document.getElementById("statusBadge");
const timeBadge = document.getElementById("timeBadge");
const sizeBadge = document.getElementById("sizeBadge");
const resBodyEl = document.getElementById("responseBody");

document.getElementById("btnSampleGet").addEventListener("click", () => {
  methodEl.value = "GET";
  urlEl.value = "https://jsonplaceholder.typicode.com/posts/1";
  headersEl.value = '{"Accept": "application/json"}';
  bodyEl.value = "";
});

document.getElementById("btnSamplePost").addEventListener("click", () => {
  methodEl.value = "POST";
  urlEl.value = "https://jsonplaceholder.typicode.com/posts";
  headersEl.value = '{"Content-Type": "application/json"}';
  bodyEl.value = JSON.stringify({ title: "API Pulse Test", body: "Hello GitHub", userId: 1 }, null, 2);
});

document.getElementById("btnCurl").addEventListener("click", () => {
  const url = urlEl.value.trim();
  if (!url) return alert("Isi URL dulu!");
  const method = methodEl.value;
  let cmd = `curl -X ${method} "${url}"`;
  try {
    const headers = JSON.parse(headersEl.value || "{}");
    Object.entries(headers).forEach(([k, v]) => {
      cmd += ` -H "${k}: ${v}"`;
    });
  } catch {}
  if (method !== "GET" && bodyEl.value.trim()) {
    cmd += ` -d '${bodyEl.value.trim().replace(/'/g, "'\\''")}'`;
  }
  navigator.clipboard.writeText(cmd);
  alert("Perintah cURL disalin ke clipboard!");
});

document.getElementById("btnSend").addEventListener("click", async () => {
  const url = urlEl.value.trim();
  if (!url) return alert("Masukkan URL endpoint terlebih dahulu.");

  let parsedHeaders = {};
  try {
    parsedHeaders = headersEl.value.trim() ? JSON.parse(headersEl.value) : {};
  } catch {
    return alert("Format Headers harus berupa JSON yang valid!");
  }

  const method = methodEl.value;
  const options = { method, headers: parsedHeaders };

  if (method !== "GET" && method !== "HEAD" && bodyEl.value.trim()) {
    options.body = bodyEl.value.trim();
  }

  const start = performance.now();
  resSection.classList.remove("hidden");
  resBodyEl.textContent = "Mengirim request...";

  try {
    const res = await fetch(url, options);
    const elapsed = Math.round(performance.now() - start);
    const rawText = await res.text();
    const bytes = new Blob([rawText]).size;

    statusBadge.textContent = `${res.status} ${res.statusText || ""}`.trim();
    statusBadge.classList.toggle("err", !res.ok);
    timeBadge.textContent = `${elapsed} ms`;
    sizeBadge.textContent = `${bytes} B`;

    try {
      resBodyEl.textContent = JSON.stringify(JSON.parse(rawText), null, 2);
    } catch {
      resBodyEl.textContent = rawText || "(Empty Response)";
    }
  } catch (err) {
    statusBadge.textContent = "NETWORK / CORS ERROR";
    statusBadge.classList.add("err");
    timeBadge.textContent = `${Math.round(performance.now() - start)} ms`;
    sizeBadge.textContent = "0 B";
    resBodyEl.textContent = `Gagal terhubung: ${err.message}\n\nTips: Pastikan server tujuan mengizinkan CORS atau gunakan endpoint publik.`;
  }
});

document.getElementById("btnCopyRes").addEventListener("click", () => {
  navigator.clipboard.writeText(resBodyEl.textContent);
  alert("Response disalin!");
});
