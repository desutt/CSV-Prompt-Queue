const requestedPaths = new Map();

chrome.downloads.onDeterminingFilename.addListener((item, suggest) => {
  const requestedPath = requestedPaths.get(item.url);
  if (requestedPath) {
    requestedPaths.delete(item.url);
    suggest({ filename: requestedPath, conflictAction: "uniquify" });
  } else {
    suggest();
  }
});

function startDownload(url, filename, language, sendResponse) {
  if (!url || !filename) {
    sendResponse({ ok: false, error: language === "en" ? "A file URL and filename are required." : "Нужны ссылка на файл и имя." });
    return;
  }
  requestedPaths.set(url, filename);
  chrome.downloads.download({ url, filename, conflictAction: "uniquify", saveAs: false }, downloadId => {
    const error = chrome.runtime.lastError?.message;
    if (error || downloadId === undefined) requestedPaths.delete(url);
    sendResponse(error ? {
      ok:false,
      error:(language === "en" ? "Download failed: " : "Не удалось скачать файл: ") + error
    } : { ok:true, downloadId });
  });
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});
});

chrome.runtime.onStartup.addListener(() => {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === "DOWNLOAD_IMAGE") {
    startDownload(message.url, message.filename, message.language, sendResponse);
    return true;
  }
  if (message?.type === "DOWNLOAD_TEXT") {
    const body = String(message.text || "");
    const url = "data:text/plain;charset=utf-8," + encodeURIComponent(body);
    startDownload(url, message.filename, message.language, sendResponse);
    return true;
  }
});
