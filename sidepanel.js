const fileInput = document.getElementById("fileInput");
const dropZone = document.getElementById("dropZone");
const uploadTitle = document.getElementById("uploadTitle");
const fileMeta = document.getElementById("fileMeta");
const pathColumn = document.getElementById("pathColumn");
const folderPath = document.getElementById("folderPath");
const runButton = document.getElementById("runBtn");
const queueControls = document.getElementById("queueControls");
const pauseButton = document.getElementById("pauseBtn");
const pauseLabel = document.getElementById("pauseLabel");
const stopButton = document.getElementById("stopBtn");
const modes = [...document.querySelectorAll(".mode")];
const modal = document.getElementById("modalBackdrop");
const textDecoder = new TextDecoder("utf-8");

let loadedData = null;
let selectedMode = "image";
let toastTimer = 0;

const PROMPT_KEYS = ["prompt", "prompts", "prompttext", "textprompt", "request", "query", "запрос", "промпт", "текст"];
const FILE_KEYS = ["filename", "file", "name", "outputname", "imagefilename", "имяфайла", "имя"];
const PATH_KEYS = ["path", "folder", "savepath", "outputpath", "saveto", "путь", "папка"];
const TEXT = {
  ru: {
    statusWaiting:"Ожидается промпт", statusReady:"Готово к запуску", statusWorking:"Выполнение очереди", statusFinished:"Завершено", statusError:"Ошибка", statusPaused:"Пауза",
    aiLabel:"Нейросеть", modeLabel:"Формат промпта", imageMode:"Текст в изображение", imageHint:"Генерация изображений",
    textMode:"Текст в текст", textHint:"Генерация текста", sourceLabel:"Файл с промптами",
    uploadTitle:"Перетащите файл сюда или нажмите для выбора", fileHint:"CSV, XLSX, TXT или JSON · TXT: один промпт на строку",
    saveLabel:"Куда сохранять", columnSave:"Путь из столбца", columnHint:"Путь для каждого результата из строки",
    folderSave:"Указать папку", folderHint:"Папка внутри Downloads", folderPlaceholder:"Например: LED/MAX",
    noPathColumn:"Без колонки пути", chooseFile:"Сначала загрузите файл", progressLabel:"Прогресс выполнения",
    run:"Do Magic", about:"Обо мне", close:"Закрыть", pause:"Пауза", resume:"Продолжить", stop:"Стоп", stopping:"Останавливаем…", stopped:"Остановлено",
    waiting:"Ожидается промпт", ready:"Готово к запуску", working:"Выполнение очереди", paused:"Пауза", finished:"Завершено", error:"Ошибка",
    readFile:"Читаю файл…", promptsLoaded:n=>n+" промптов загружено", completed:(a,b)=>a+" из "+b+" выполнено",
    processing:name=>"Сейчас обрабатывается: "+name,
    errZip:"Файл XLSX повреждён или не содержит корректную ZIP-структуру.",
    errZipCompression:"В этом XLSX используется неподдерживаемый способ сжатия.",
    errXlsxBrowser:"Чтение XLSX не поддерживается этой версией браузера.",
    errXml:"Не удалось прочитать данные листа XLSX.",
    errWorkbook:"В XLSX не найдены данные книги.", errSheet:"В XLSX не найден первый лист.",
    errNoRows:"В файле не найдены строки с промптами.",
    errNoPrompts:"Промпты не найдены. Добавьте столбец prompt/промпт или разместите по одному промпту в каждой строке.",
    errJson:"Не удалось прочитать JSON. Проверьте синтаксис файла.",
    errUnsupported:"Выберите файл CSV, XLSX, TXT или JSON.",
    errPath:"Путь должен быть относительным внутри Downloads и не может содержать «..».",
    errFolder:"Укажите название папки внутри Downloads.",
    errNoFile:"Сначала загрузите файл с промптами.",
    errNoTab:"Не удалось определить активную вкладку браузера.",
    errOpenChatGPT:"Откройте ChatGPT в активной вкладке и запустите очередь ещё раз.",
    helpTitle:"Как подготовить файл",
    helpHtml:'<p><b>CSV и XLSX.</b> Первая строка — заголовки, одна строка таблицы — один промпт. Обязателен столбец <code>prompt</code>; также распознаются «промпт», «текст» и «запрос». Для имени файла и пути можно добавить столбцы <code>filename</code> и <code>path</code>. В XLSX используется первый лист.</p><p>В CSV значения с запятыми, кавычками или переносами строк заключайте в двойные кавычки; кавычки внутри значения удваивайте: <code>&quot;A &quot;&quot;quoted&quot;&quot; prompt&quot;</code>.</p><p><b>TXT.</b> Один непустой ряд — один промпт. Заголовок не нужен.</p><p><b>JSON.</b> Подойдёт массив строк, массив объектов с полем <code>prompt</code> или объект с массивом <code>prompts</code>, <code>items</code> или <code>rows</code>. В объекте можно также задать <code>filename</code> и <code>path</code>.</p><pre><code>[{&quot;prompt&quot;:&quot;Describe a neon city&quot;,&quot;filename&quot;:&quot;city-01&quot;,&quot;path&quot;:&quot;Campaign/City&quot;}]</code></pre><p><b>Путь сохранения.</b> Он всегда относительный к папке Downloads. Например, <code>Campaign/City</code> создаст подпапки внутри Downloads. Не указывайте абсолютный путь вроде <code>C:\\Users\\Name</code> или <code>/Users/name</code> и не используйте сегмент <code>..</code>. Путь можно взять из столбца для каждой строки или указать одну папку для всей очереди.</p><p>Для изображений расширение создаёт файлы картинок; для режима «Текст в текст» сохраняет ответы в TXT.</p>',
    aboutTitle:"Обо мне",
    aboutHtml:'<p>Привет! Надеюсь, это бесплатное расширение поможет вам решить проблему генерации большого объёма изображений и текста. Если вы столкнулись с проблемами, напишите мне в Telegram: <a href="https://t.me/desudesubb" target="_blank" rel="noreferrer">@desudesubb</a>.</p><p>Соня.</p>'
  },
  en: {
    statusWaiting:"Waiting for prompt", statusReady:"Ready to run", statusWorking:"Queue in progress", statusFinished:"Finished", statusError:"Error", statusPaused:"Paused",
    aiLabel:"AI platform", modeLabel:"Prompt format", imageMode:"Text to Image", imageHint:"Image generation",
    textMode:"Text to Text", textHint:"Text generation", sourceLabel:"Prompt file",
    uploadTitle:"Drop a file here or click to browse", fileHint:"CSV, XLSX, TXT, or JSON · TXT: one prompt per line",
    saveLabel:"Save destination", columnSave:"Path from a column", columnHint:"Use a row's path for each result",
    folderSave:"Choose a folder", folderHint:"Folder inside Downloads", folderPlaceholder:"Example: LED/MAX",
    noPathColumn:"No path column", chooseFile:"Upload a file first", progressLabel:"Execution progress",
    run:"Do Magic", about:"About me", close:"Close", pause:"Pause", resume:"Resume", stop:"Stop", stopping:"Stopping…", stopped:"Stopped",
    waiting:"Waiting for prompt", ready:"Ready to run", working:"Queue in progress", paused:"Paused", finished:"Finished", error:"Error",
    readFile:"Reading file…", promptsLoaded:n=>n+" prompts loaded", completed:(a,b)=>a+" of "+b+" completed",
    processing:name=>"Now processing: "+name,
    errZip:"This XLSX file is damaged or does not contain a valid ZIP directory.",
    errZipCompression:"This XLSX file uses an unsupported compression method.",
    errXlsxBrowser:"XLSX reading is not supported by this browser version.",
    errXml:"Could not read the worksheet data in this XLSX file.",
    errWorkbook:"The XLSX workbook metadata is missing.", errSheet:"The first worksheet is missing from this XLSX file.",
    errNoRows:"No prompt rows were found in this file.",
    errNoPrompts:"No prompts were found. Add a prompt column or put one prompt in each row.",
    errJson:"Could not read the JSON file. Check its syntax.",
    errUnsupported:"Please choose a CSV, XLSX, TXT, or JSON file.",
    errPath:"Save paths must be relative to Downloads and cannot contain '..'.",
    errFolder:"Enter a folder name inside Downloads.",
    errNoFile:"Choose a prompt file first.",
    errNoTab:"No active browser tab was found.",
    errOpenChatGPT:"Open ChatGPT in the active tab, then start the queue again.",
    helpTitle:"Prompt file guide",
    helpHtml:'<p><b>CSV and XLSX.</b> Use the first row for headers and one table row per prompt. A <code>prompt</code> column is required; <code>filename</code> and <code>path</code> columns are optional. XLSX reads the first worksheet.</p><p>In CSV, wrap values containing commas, quotes, or line breaks in double quotes; double any quote inside a value: <code>&quot;A &quot;&quot;quoted&quot;&quot; prompt&quot;</code>.</p><p><b>TXT.</b> Each non-empty line is one prompt. No header is needed.</p><p><b>JSON.</b> Use an array of prompt strings, an array of objects with a <code>prompt</code> field, or an object containing a <code>prompts</code>, <code>items</code>, or <code>rows</code> array. Objects may also include <code>filename</code> and <code>path</code>.</p><pre><code>[{&quot;prompt&quot;:&quot;Describe a neon city&quot;,&quot;filename&quot;:&quot;city-01&quot;,&quot;path&quot;:&quot;Campaign/City&quot;}]</code></pre><p><b>Save path.</b> Paths are always relative to Downloads. For example, <code>Campaign/City</code> creates subfolders inside Downloads. Do not enter an absolute path such as <code>C:\\Users\\Name</code> or <code>/Users/name</code>, and do not use a <code>..</code> segment. Use a path column for row-by-row folders or choose one folder for the whole queue.</p><p>Image mode downloads generated images. Text mode saves each response as a TXT file.</p>',
    aboutTitle:"About me",
    aboutHtml:'<p>Hi! I hope this free extension helps you generate large volumes of images and text. If you run into any issues, message me on Telegram: <a href="https://t.me/desudesubb" target="_blank" rel="noreferrer">@desudesubb</a>.</p><p>Sonya.</p>'
  }
};

window.CPQ_TEXT = TEXT;

let currentLang = "ru";
let currentBatchState = {};
function tr(key) { return TEXT[currentLang][key]; }

function normalizeKey(value) {
  return String(value ?? "").trim().toLowerCase().replace(/[\s._-]+/g, "");
}

function matchesKey(value, keys) {
  return keys.includes(normalizeKey(value));
}

function parseDelimited(text, delimiter) {
  const rows = [];
  let row = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"') {
      if (quoted && text[i + 1] === '"') { cell += '"'; i++; }
      else quoted = !quoted;
    } else if (char === delimiter && !quoted) {
      row.push(cell); cell = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else {
      cell += char;
    }
  }
  if (cell.length || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

function detectDelimiter(text) {
  const firstLine = text.split(/\r?\n/, 1)[0] || "";
  const options = [",", ";", "\t"];
  return options.sort((a, b) => firstLine.split(b).length - firstLine.split(a).length)[0];
}

function matrixFromObjects(records) {
  if (!records.length) return [];
  if (typeof records[0] === "string" || typeof records[0] === "number") {
    return [["prompt"], ...records.map(value => [String(value)])];
  }
  const headers = [...new Set(records.flatMap(record => Object.keys(record || {})))];
  return [headers, ...records.map(record => headers.map(key => record?.[key] ?? ""))];
}

async function readZip(file) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let eocd = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65558); i--) {
    if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error(tr("errZip"));
  const count = view.getUint16(eocd + 10, true);
  let cursor = view.getUint32(eocd + 16, true);
  const entries = new Map();
  for (let i = 0; i < count; i++) {
    if (view.getUint32(cursor, true) !== 0x02014b50) break;
    const method = view.getUint16(cursor + 10, true);
    const compressedSize = view.getUint32(cursor + 20, true);
    const nameLength = view.getUint16(cursor + 28, true);
    const extraLength = view.getUint16(cursor + 30, true);
    const commentLength = view.getUint16(cursor + 32, true);
    const localOffset = view.getUint32(cursor + 42, true);
    const name = textDecoder.decode(bytes.slice(cursor + 46, cursor + 46 + nameLength));
    const localNameLength = view.getUint16(localOffset + 26, true);
    const localExtraLength = view.getUint16(localOffset + 28, true);
    const start = localOffset + 30 + localNameLength + localExtraLength;
    entries.set(name, { method, data: bytes.slice(start, start + compressedSize) });
    cursor += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
}

async function unzipEntry(entries, name) {
  const entry = entries.get(name);
  if (!entry) return null;
  if (entry.method === 0) return entry.data;
  if (entry.method !== 8) throw new Error(tr("errZipCompression"));
  if (typeof DecompressionStream === "undefined") throw new Error(tr("errXlsxBrowser"));
  const stream = new Blob([entry.data]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

function xmlDocument(bytes) {
  if (!bytes) return null;
  const doc = new DOMParser().parseFromString(textDecoder.decode(bytes), "application/xml");
  if (doc.querySelector("parsererror")) throw new Error(tr("errXml"));
  return doc;
}

function normalizedZipPath(path) {
  const stack = [];
  for (const part of path.replace(/^\//, "").split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") stack.pop(); else stack.push(part);
  }
  return stack.join("/");
}

async function readXlsx(file) {
  const entries = await readZip(file);
  const workbook = xmlDocument(await unzipEntry(entries, "xl/workbook.xml"));
  if (!workbook) throw new Error(tr("errWorkbook"));
  const sheet = workbook.getElementsByTagName("sheet")[0];
  const relId = sheet?.getAttribute("r:id");
  let sheetPath = "xl/worksheets/sheet1.xml";
  const relationships = xmlDocument(await unzipEntry(entries, "xl/_rels/workbook.xml.rels"));
  if (relId && relationships) {
    const rel = [...relationships.getElementsByTagName("Relationship")].find(item => item.getAttribute("Id") === relId);
    if (rel?.getAttribute("Target")) {
      const target = rel.getAttribute("Target");
      sheetPath = normalizedZipPath(target.startsWith("/") ? target : "xl/" + target);
    }
  }
  const sharedDoc = xmlDocument(await unzipEntry(entries, "xl/sharedStrings.xml"));
  const shared = sharedDoc ? [...sharedDoc.getElementsByTagName("si")].map(item => item.textContent || "") : [];
  const sheetDoc = xmlDocument(await unzipEntry(entries, sheetPath));
  if (!sheetDoc) throw new Error(tr("errSheet"));
  const rows = [];
  for (const rowElement of [...sheetDoc.getElementsByTagName("row")]) {
    const row = [];
    for (const cell of [...rowElement.getElementsByTagName("c")]) {
      const ref = cell.getAttribute("r") || "";
      const letters = ref.match(/[A-Z]+/i)?.[0] || "A";
      let column = 0;
      for (const letter of letters.toUpperCase()) column = column * 26 + letter.charCodeAt(0) - 64;
      column--;
      const type = cell.getAttribute("t");
      const value = cell.getElementsByTagName("v")[0]?.textContent ?? "";
      const inline = [...cell.getElementsByTagName("t")].map(node => node.textContent || "").join("");
      row[column] = type === "s" ? (shared[Number(value)] ?? "") : type === "inlineStr" ? inline : value;
    }
    rows.push(row.map(value => value ?? ""));
  }
  return rows;
}

function analyzeMatrix(matrix) {
  const rows = matrix.filter(row => row.some(cell => String(cell ?? "").trim() !== ""));
  if (!rows.length) throw new Error(tr("errNoRows"));
  const first = rows[0].map(value => String(value ?? "").trim());
  const promptColumn = first.findIndex(value => matchesKey(value, PROMPT_KEYS));
  let headers = [];
  let dataRows = rows;
  let headerRow = false;
  if (promptColumn >= 0) {
    headers = first;
    dataRows = rows.slice(1);
    headerRow = true;
  } else {
    const possibleHeader = first.some(value => matchesKey(value, FILE_KEYS) || matchesKey(value, PATH_KEYS));
    if (possibleHeader) {
      headers = first;
      dataRows = rows.slice(1);
      headerRow = true;
    }
  }
  const promptIndex = headerRow
    ? (promptColumn >= 0 ? promptColumn : Math.max(0, headers.findIndex(value => !matchesKey(value, FILE_KEYS) && !matchesKey(value, PATH_KEYS))))
    : 0;
  const filenameIndex = headerRow ? headers.findIndex(value => matchesKey(value, FILE_KEYS)) : -1;
  const pathIndex = headerRow ? headers.findIndex(value => matchesKey(value, PATH_KEYS)) : -1;
  const prompts = dataRows
    .map(row => ({ row, prompt: String(row[promptIndex] ?? "").trim() }))
    .filter(item => item.prompt);
  if (!prompts.length) throw new Error(tr("errNoPrompts"));
  return { headers, rows: prompts, promptIndex, filenameIndex, pathIndex };
}

async function parseFile(file) {
  const ext = file.name.split(".").pop().toLowerCase();
  let matrix;
  if (ext === "txt") {
    matrix = [["prompt"], ...textDecoder.decode(await file.arrayBuffer()).replace(/^\uFEFF/, "").split(/\r?\n/).filter(line => line.trim()).map(line => [line])];
  } else if (ext === "json") {
    let data;
    try { data = JSON.parse(textDecoder.decode(await file.arrayBuffer())); }
    catch { throw new Error(tr("errJson")); }
    const records = Array.isArray(data) ? data : data?.prompts || data?.items || data?.rows || [data];
    matrix = Array.isArray(records) ? matrixFromObjects(records) : matrixFromObjects([records]);
  } else if (ext === "xlsx") {
    matrix = await readXlsx(file);
  } else if (ext === "csv") {
    const text = textDecoder.decode(await file.arrayBuffer()).replace(/^\uFEFF/, "");
    matrix = parseDelimited(text, detectDelimiter(text));
  } else {
    throw new Error(tr("errUnsupported"));
  }
  return analyzeMatrix(matrix);
}

function populatePathColumns(data, preserveSelection = false) {
  const previous = pathColumn.value;
  const hadPreviousOptions = pathColumn.options.length > 1;
  pathColumn.replaceChildren();
  const none = new Option(tr("noPathColumn"), "");
  pathColumn.add(none);
  data.headers.forEach((header, index) => {
    pathColumn.add(new Option(header || ("Column " + (index + 1)), String(index)));
  });
  const previousExists = [...pathColumn.options].some(option => option.value === previous);
  pathColumn.value = preserveSelection && hadPreviousOptions && previousExists ? previous : (data.pathIndex >= 0 ? String(data.pathIndex) : "");
  pathColumn.disabled = data.headers.length === 0 || document.querySelector('input[name="saveMode"]:checked').value === "folder";
}

function safeRelativePath(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  if (/^(?:[a-z]:|[\\/])/i.test(raw) || raw.split(/[\\/]/).includes("..")) {
    throw new Error(tr("errPath"));
  }
  return raw.split(/[\\/]+/).filter(part => part && part !== ".")
    .map(part => part.replace(/[\\/:*?"<>|]/g, "_").trim()).filter(Boolean).join("/");
}

function safeFilename(value, index, mode) {
  let name = String(value || "").trim();
  if (!name) name = "prompt_" + String(index + 1).padStart(4, "0");
  name = name.split(/[\\/]/).pop().replace(/[\\/:*?"<>|]/g, "_").trim();
  if (!name) name = "prompt_" + String(index + 1).padStart(4, "0");
  const ext = mode === "image" ? ".png" : ".txt";
  const currentExtension = name.match(/\.([a-z0-9]{1,8})$/i)?.[1]?.toLowerCase();
  const allowedImageExtension = ["png", "jpg", "jpeg", "webp"].includes(currentExtension);
  if (mode === "image" && !allowedImageExtension) name = name.replace(/\.[a-z0-9]{1,8}$/i, "") + ext;
  if (mode === "text" && currentExtension !== "txt") name = name.replace(/\.[a-z0-9]{1,8}$/i, "") + ext;
  return name;
}

function buildJobs() {
  if (!loadedData) throw new Error(tr("errNoFile"));
  const saveMode = document.querySelector('input[name="saveMode"]:checked').value;
  const selectedPathColumn = pathColumn.value === "" ? -1 : Number(pathColumn.value);
  const folder = saveMode === "folder" ? safeRelativePath(folderPath.value) : "";
  if (saveMode === "folder" && !folder) throw new Error(tr("errFolder"));

  return loadedData.rows.map((item, index) => {
    const prompt = item.prompt;
    const row = item.row;
    const fromColumn = saveMode === "column" && selectedPathColumn >= 0 ? row[selectedPathColumn] : "";
    const columnPath = fromColumn;
    const filenameValue = loadedData.filenameIndex >= 0 ? row[loadedData.filenameIndex] : "";
    return {
      prompt,
      filename: safeFilename(filenameValue, index, selectedMode),
      path: saveMode === "folder" ? folder : safeRelativePath(columnPath),
      mode: selectedMode
    };
  });
}

function showError(message) {
  setState("error", message);
}

function setState(status, detail) {
  const isWorking = status === "working" || status === "running";
  const stateText = isWorking ? tr("working") :
    status === "paused" ? tr("paused") :
    status === "stopping" ? tr("stopping") :
    status === "stopped" ? tr("stopped") :
    status === "done" ? tr("finished") :
    status === "error" ? tr("error") :
    status === "ready" || status === "queued" ? tr("ready") :
    tr("waiting");
  document.getElementById("globalStatus").textContent = stateText;
  const statusElement = document.getElementById("statusState");
  statusElement.textContent = stateText;
  statusElement.className = "status-state" + (isWorking ? " working" : status === "paused" ? " paused" : status === "stopping" ? " stopping" : status === "stopped" || status === "done" ? " finished" : status === "error" ? " error" : "");
  const dot = document.getElementById("stateDot");
  dot.className = "dot" + (isWorking || status === "paused" ? " working" : status === "done" || status === "stopped" ? " finished" : "");
  if (detail !== undefined) document.getElementById("statusDetail").textContent = detail || "";
}

function renderBatchState(state = {}) {
  currentBatchState = state;
  const total = Number(state.total || 0);
  const completed = Math.min(Number(state.completed || 0), total);
  const percent = total ? Math.round(completed * 100 / total) : 0;
  document.getElementById("progressFill").style.width = percent + "%";
  document.getElementById("progressPercent").textContent = percent + "%";
  document.getElementById("progressCount").textContent = tr("completed")(completed, total);
  setState(state.status || "idle", state.error || (state.current ? tr("processing")(state.current) : ""));
  const active = ["running", "paused", "stopping"].includes(state.status);
  queueControls.hidden = !active;
  pauseButton.disabled = state.status === "stopping";
  stopButton.disabled = state.status === "stopping";
  pauseLabel.textContent = state.status === "paused" ? tr("resume") : tr("pause");
  runButton.disabled = active;
}

async function acceptFile(file) {
  if (!file) return;
  loadedData = null;
  uploadTitle.textContent = file.name;
  fileMeta.textContent = tr("readFile");
  pathColumn.replaceChildren(new Option(tr("chooseFile"), ""));
  pathColumn.disabled = true;
  try {
    loadedData = await parseFile(file);
    populatePathColumns(loadedData);
    fileMeta.textContent = tr("promptsLoaded")(loadedData.rows.length);
    document.getElementById("progressCount").textContent = tr("completed")(0, loadedData.rows.length);
    document.getElementById("progressPercent").textContent = "0%";
    document.getElementById("progressFill").style.width = "0%";
    setState("ready", "");
  } catch (error) {
    loadedData = null;
    fileMeta.textContent = "";
    showError(error.message || String(error));
  }
}

fileInput.addEventListener("change", event => acceptFile(event.target.files[0]));
dropZone.addEventListener("dragover", event => { event.preventDefault(); dropZone.classList.add("dragover"); });
dropZone.addEventListener("dragleave", () => dropZone.classList.remove("dragover"));
dropZone.addEventListener("drop", event => {
  event.preventDefault();
  dropZone.classList.remove("dragover");
  acceptFile(event.dataTransfer.files[0]);
});

modes.forEach(button => button.addEventListener("click", () => {
  modes.forEach(item => item.classList.remove("active"));
  button.classList.add("active");
  selectedMode = button.dataset.mode;
}));

document.querySelectorAll('input[name="saveMode"]').forEach(input => input.addEventListener("change", () => {
  const useFolder = document.querySelector('input[name="saveMode"]:checked').value === "folder";
  folderPath.disabled = !useFolder;
  pathColumn.disabled = useFolder || !loadedData || loadedData.headers.length === 0;
}));

document.getElementById("runBtn").addEventListener("click", async () => {
  try {
    const jobs = buildJobs();
    const tabs = await chrome.tabs.query({ active:true, currentWindow:true });
    if (!tabs[0]?.id) throw new Error(tr("errNoTab"));
    await chrome.storage.local.set({
      batchJobs: jobs,
      batchState: { status:"queued", index:0, completed:0, total:jobs.length, current:"", error:"", mode:selectedMode, tabId:tabs[0].id }
    });
    try {
      await chrome.tabs.sendMessage(tabs[0].id, { type:"START_BATCH" });
    } catch {
      throw new Error(tr("errOpenChatGPT"));
    }
    renderBatchState({ status:"running", total:jobs.length, completed:0, tabId:tabs[0].id });
  } catch (error) {
    showError(error.message || String(error));
  }
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.batchState) renderBatchState(changes.batchState.newValue || {});
});

function openModal(title, html) {
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalText").innerHTML = html;
  if (!modal.open) modal.showModal();
}

function applyLanguage() {
  const text = TEXT[currentLang];
  document.documentElement.lang = currentLang;
  document.getElementById("queueStatus").setAttribute("aria-label", text.progressLabel);
  document.getElementById("langRu").classList.toggle("active", currentLang === "ru");
  document.getElementById("langEn").classList.toggle("active", currentLang === "en");
  document.getElementById("aiLabel").textContent = text.aiLabel;
  document.getElementById("aiSelect").setAttribute("aria-label", text.aiLabel);
  document.getElementById("modeLabel").textContent = text.modeLabel;
  document.getElementById("imageModeLabel").textContent = text.imageMode;
  document.getElementById("imageModeHint").textContent = text.imageHint;
  document.getElementById("textModeLabel").textContent = text.textMode;
  document.getElementById("textModeHint").textContent = text.textHint;
  document.getElementById("sourceLabel").textContent = text.sourceLabel;
  document.getElementById("uploadTitle").textContent = loadedData ? document.getElementById("uploadTitle").textContent : text.uploadTitle;
  document.getElementById("fileHint").textContent = text.fileHint;
  document.getElementById("saveLabel").textContent = text.saveLabel;
  document.getElementById("columnSaveLabel").textContent = text.columnSave;
  document.getElementById("columnSaveHint").textContent = text.columnHint;
  document.getElementById("folderSaveLabel").textContent = text.folderSave;
  document.getElementById("folderSaveHint").textContent = text.folderHint;
  folderPath.placeholder = text.folderPlaceholder;
  pathColumn.setAttribute("aria-label", currentLang === "ru" ? "Столбец с путём" : "Path column");
  document.getElementById("runLabel").textContent = text.run;
  document.getElementById("pauseLabel").textContent = currentBatchState.status === "paused" ? text.resume : text.pause;
  document.getElementById("stopLabel").textContent = text.stop;
  document.getElementById("progressLabel").textContent = text.progressLabel;
  document.getElementById("aboutLabel").textContent = text.about;
  document.getElementById("helpBtn").setAttribute("aria-label", currentLang === "ru" ? "Помощь" : "Help");
  document.getElementById("closeModal").setAttribute("aria-label", text.close);
  if (loadedData) {
    populatePathColumns(loadedData, true);
    fileMeta.textContent = text.promptsLoaded(loadedData.rows.length);
  } else {
    pathColumn.replaceChildren(new Option(text.chooseFile, ""));
    pathColumn.disabled = true;
  }
  renderBatchState(currentBatchState);
}

window.addEventListener("cpq-language-change", event => {
  currentLang = event.detail?.language === "en" ? "en" : "ru";
  applyLanguage();
});

try {
  const savedLanguage = localStorage.getItem("csv-prompt-queue-language");
  if (savedLanguage === "en" || savedLanguage === "ru") currentLang = savedLanguage;
} catch {}
applyLanguage();
try {
  chrome.storage.local.get(["batchState"]).then(({ batchState }) => renderBatchState(batchState || {})).catch(() => {});
} catch { renderBatchState({}); }
