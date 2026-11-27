(() => {
  const $ = id => document.getElementById(id);
  const modal = $("modalBackdrop");
  const fallback = {
    ru: {
      aiLabel:"Нейросеть", modeLabel:"Формат промпта", imageMode:"Текст в изображение", imageHint:"Генерация изображений",
      textMode:"Текст в текст", textHint:"Генерация текста", sourceLabel:"Файл с промптами",
      uploadTitle:"Перетащите файл сюда или нажмите для выбора", fileHint:"CSV, XLSX, TXT или JSON · TXT: один промпт на строку",
      saveLabel:"Куда сохранять", columnSave:"Путь из столбца", columnHint:"Путь для каждого результата из строки",
      folderSave:"Указать папку", folderHint:"Папка внутри Downloads", folderPlaceholder:"Например: LED/MAX",
      progressLabel:"Прогресс выполнения", about:"Обо мне", close:"Закрыть", pause:"Пауза", resume:"Продолжить", stop:"Стоп", waiting:"Ожидается промпт",
      helpTitle:"Как подготовить файл",
      helpHtml:'<p><b>CSV и XLSX.</b> Первая строка — заголовки, одна строка таблицы — один промпт. Добавьте обязательный столбец <code>prompt</code> (также распознаются «промпт», «текст», «запрос»). Необязательные столбцы: <code>filename</code> и <code>path</code>. Для XLSX читается первый лист.</p><p>В CSV значения с запятыми, кавычками или переносами строк заключайте в двойные кавычки; кавычки внутри удваивайте.</p><p><b>TXT.</b> Один непустой ряд — один промпт, заголовок не нужен.</p><p><b>JSON.</b> Подойдёт массив строк, объектов с полем <code>prompt</code> или объект с массивом <code>prompts</code>, <code>items</code> либо <code>rows</code>.</p><p><b>Путь сохранения.</b> Указывайте относительный путь внутри Downloads, например <code>Campaign/City</code>. Не указывайте абсолютный путь и не используйте <code>..</code>. Путь можно взять из столбца или задать одну папку для всей очереди.</p>',
      aboutTitle:"Обо мне", aboutHtml:'<p>Привет! Надеюсь, это бесплатное расширение поможет вам решить проблему генерации большого объёма изображений и текста. Если вы столкнулись с проблемами, напишите мне в Telegram: <a href="https://t.me/desudesubb" target="_blank" rel="noreferrer">@desudesubb</a>.</p><p>Соня.</p>'
    },
    en: {
      aiLabel:"AI platform", modeLabel:"Prompt format", imageMode:"Text to Image", imageHint:"Image generation",
      textMode:"Text to Text", textHint:"Text generation", sourceLabel:"Prompt file",
      uploadTitle:"Drop a file here or click to browse", fileHint:"CSV, XLSX, TXT, or JSON · TXT: one prompt per line",
      saveLabel:"Save destination", columnSave:"Path from a column", columnHint:"Use a row's path for each result",
      folderSave:"Choose a folder", folderHint:"Folder inside Downloads", folderPlaceholder:"Example: LED/MAX",
      progressLabel:"Execution progress", about:"About me", close:"Close", pause:"Pause", resume:"Resume", stop:"Stop", waiting:"Waiting for prompt",
      helpTitle:"Prompt file guide",
      helpHtml:'<p><b>CSV and XLSX.</b> Use the first row for headers and one table row per prompt. Add a required <code>prompt</code> column. Optional columns: <code>filename</code> and <code>path</code>. XLSX reads the first worksheet.</p><p>In CSV, wrap values containing commas, quotes, or line breaks in double quotes; double any quote inside a value.</p><p><b>TXT.</b> Each non-empty line is one prompt. No header is needed.</p><p><b>JSON.</b> Use an array of strings, objects with a <code>prompt</code> field, or an object containing a <code>prompts</code>, <code>items</code>, or <code>rows</code> array.</p><p><b>Save path.</b> Paths are relative to Downloads, for example <code>Campaign/City</code>. Do not enter an absolute path or use <code>..</code>. Use a path column for row-by-row folders or choose one folder for the whole queue.</p>',
      aboutTitle:"About me", aboutHtml:'<p>Hi! I hope this free extension helps you generate large volumes of images and text. If you run into any issues, message me on Telegram: <a href="https://t.me/desudesubb" target="_blank" rel="noreferrer">@desudesubb</a>.</p><p>Sonya.</p>'
    }
  };

  function dictionary(language) {
    return window.CPQ_TEXT?.[language] || fallback[language];
  }

  function apply(language) {
    const text = dictionary(language);
    document.documentElement.lang = language;
    $("languageSwitch").setAttribute("aria-label", language === "ru" ? "Язык" : "Language");
    $("queueStatus").setAttribute("aria-label", text.progressLabel);
    $("langRu").classList.toggle("active", language === "ru");
    $("langEn").classList.toggle("active", language === "en");
    $("aiLabel").textContent = text.aiLabel;
    $("aiSelect").setAttribute("aria-label", text.aiLabel);
    $("modeLabel").textContent = text.modeLabel;
    $("imageModeLabel").textContent = text.imageMode;
    $("imageModeHint").textContent = text.imageHint;
    $("textModeLabel").textContent = text.textMode;
    $("textModeHint").textContent = text.textHint;
    $("sourceLabel").textContent = text.sourceLabel;
    if (!$("fileInput").files?.length) $("uploadTitle").textContent = text.uploadTitle;
    $("fileHint").textContent = text.fileHint;
    $("saveLabel").textContent = text.saveLabel;
    $("columnSaveLabel").textContent = text.columnSave;
    $("columnSaveHint").textContent = text.columnHint;
    $("folderSaveLabel").textContent = text.folderSave;
    $("folderSaveHint").textContent = text.folderHint;
    $("folderPath").placeholder = text.folderPlaceholder;
    $("runLabel").textContent = "Do Magic";
    $("pauseLabel").textContent = $("statusState").classList.contains("paused") ? text.resume : text.pause;
    $("stopLabel").textContent = text.stop;
    $("progressLabel").textContent = language === "ru" ? "Прогресс выполнения" : text.progressLabel;
    $("aboutLabel").textContent = text.about;
    $("helpBtn").setAttribute("aria-label", language === "ru" ? "Вопрос" : "Help");
    $("closeModal").setAttribute("aria-label", text.close);
    if (!$("fileMeta").textContent) $("globalStatus").textContent = text.waiting;
    if (modal.open && modal.dataset.view) show(modal.dataset.view, language);
  }

  function show(view, language = document.documentElement.lang || "ru") {
    const text = dictionary(language);
    modal.dataset.view = view;
    $("modalTitle").textContent = view === "help" ? text.helpTitle : text.aboutTitle;
    $("modalText").innerHTML = view === "help" ? text.helpHtml : text.aboutHtml;
    if (!modal.open) modal.showModal();
  }

  async function sendQueueCommand(type, batchState) {
    try {
      let tabId = batchState.tabId;
      if (!tabId) {
        const [activeTab] = await chrome.tabs.query({ active:true, currentWindow:true });
        tabId = activeTab?.id;
      }
      if (!tabId) throw new Error("Не удалось найти вкладку ChatGPT.");
      const response = await chrome.tabs.sendMessage(tabId, { type });
      if (response && response.ok === false) throw new Error(response.error || "Queue control was rejected.");
    } catch (error) {
      console.error("Queue control failed:", error);
      const { batchState = {} } = await chrome.storage.local.get("batchState");
      await chrome.storage.local.set({ batchState:{ ...batchState, status:"error", error:error.message || String(error) } });
    }
  }

  function setLanguage(language) {
    language = language === "en" ? "en" : "ru";
    try { localStorage.setItem("csv-prompt-queue-language", language); } catch {}
    apply(language);
    window.dispatchEvent(new CustomEvent("cpq-language-change", { detail:{ language } }));
  }

  $("langRu").addEventListener("click", () => setLanguage("ru"));
  $("langEn").addEventListener("click", () => setLanguage("en"));
  $("helpBtn").addEventListener("click", () => show("help"));
  $("aboutBtn").addEventListener("click", () => show("about"));
  $("closeModal").addEventListener("click", () => modal.close());
  $("pauseBtn").addEventListener("click", async () => {
    const { batchState = {} } = await chrome.storage.local.get("batchState");
    await sendQueueCommand(batchState.status === "paused" ? "RESUME_BATCH" : "PAUSE_BATCH", batchState);
  });
  $("stopBtn").addEventListener("click", async () => {
    const { batchState = {} } = await chrome.storage.local.get("batchState");
    await sendQueueCommand("STOP_BATCH", batchState);
  });
  modal.addEventListener("click", event => { if (event.target === modal) modal.close(); });

  let language = "ru";
  try { language = localStorage.getItem("csv-prompt-queue-language") === "en" ? "en" : "ru"; } catch {}
  apply(language);
})();
