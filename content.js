let batchRunning = false;
let batchPaused = false;
let batchStopRequested = false;
let batchLanguage = "ru";

function messageText(ru, en) {
  return batchLanguage === "en" ? en : ru;
}

async function checkBatchControl() {
  while (batchPaused && !batchStopRequested) {
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  if (batchStopRequested) {
    const stopped = new Error("Queue stopped by user");
    stopped.name = "BatchStopped";
    throw stopped;
  }
}

async function batchDelay(ms) {
  const deadline = Date.now() + ms;
  while (Date.now() < deadline) {
    await checkBatchControl();
    await new Promise(resolve => setTimeout(resolve, Math.min(200, deadline - Date.now())));
  }
}

function composer() {
  const selectors = ["#prompt-textarea", '[contenteditable="true"][data-testid*="composer"]', '[contenteditable="true"]', "textarea"];
  const candidates = selectors.flatMap(selector => [...document.querySelectorAll(selector)]);
  return candidates.reverse().find(el => el.getClientRects().length && !el.disabled && el.getAttribute("aria-disabled") !== "true") || null;
}

function setComposerText(el, text) {
  el.focus();
  if (el.tagName === "TEXTAREA" || el.tagName === "INPUT") {
    const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value")?.set;
    if (setter) setter.call(el, text); else el.value = text;
    el.dispatchEvent(new InputEvent("input", { bubbles:true, inputType:"insertText", data:text }));
    return;
  }
  document.execCommand("selectAll", false);
  const inserted = document.execCommand("insertText", false, text);
  if (!inserted || !el.textContent?.trim()) {
    el.replaceChildren();
    const p = document.createElement("p");
    p.textContent = text;
    el.appendChild(p);
    el.dispatchEvent(new InputEvent("input", { bubbles:true, inputType:"insertText", data:text }));
  }
}

function sendButton() {
  const buttons = [
    ...document.querySelectorAll('button[data-testid*="send"]'),
    ...[...document.querySelectorAll("button")].filter(button => {
      const label = (button.getAttribute("aria-label") || "") + " " + (button.getAttribute("title") || "");
      return /send prompt|send message|отправить запрос|отправить/i.test(label);
    })
  ];
  return buttons.reverse().find(button => button.getClientRects().length) || null;
}

function stopCurrentGeneration() {
  const stop = document.querySelector('button[data-testid*="stop"]') || [...document.querySelectorAll("button")].find(button => {
    const label = (button.getAttribute("aria-label") || "") + " " + (button.getAttribute("title") || "");
    return /stop (generating|streaming)|остановить|прекратить/i.test(label);
  });
  if (stop && stop.getClientRects().length && !stop.disabled) stop.click();
}

function generating() {
  return !!(document.querySelector('button[data-testid*="stop"]') ||
    [...document.querySelectorAll("button")].some(button => {
      const label = (button.getAttribute("aria-label") || "") + " " + (button.getAttribute("title") || "");
      return /stop (generating|streaming)|остановить|прекратить/i.test(label);
    }) ||
    [...document.querySelectorAll('[aria-busy="true"]')].some(el =>
      el.matches('[data-message-author-role="assistant"], [data-testid^="conversation-turn"]') ||
      el.closest('[data-message-author-role="assistant"], [data-testid^="conversation-turn"]')
    ));
}

async function waitForComposerReady(timeoutMs = 5 * 60 * 1000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    await checkBatchControl();
    const input = composer();
    if (input && !generating()) return input;
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  throw new Error(messageText(
    "ChatGPT не освободил поле ввода. Проверьте, не появилось ли уведомление об ограничении или просьба перезагрузить страницу.",
    "ChatGPT has not freed the prompt field. Check for a limit notice or a page reload request."
  ));
}

async function waitForSendReady(timeoutMs = 2 * 60 * 1000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    await checkBatchControl();
    const button = sendButton();
    if (button && !button.disabled && button.getAttribute("aria-disabled") !== "true") return button;
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  throw new Error(messageText(
    "Кнопка отправки ChatGPT всё ещё неактивна. Проверьте, вставился ли промпт и не появилось ли уведомление об ограничении.",
    "The ChatGPT send button is still disabled. Check whether the prompt was inserted or a limit notice appeared."
  ));
}

function imageSnapshot() {
  return new Set([...document.images].map(image => image.currentSrc || image.src));
}

async function waitForImage(oldSources) {
  const deadline = Date.now() + 15 * 60 * 1000;
  let stableCandidate = null, idleSince = 0, generationSeen = false;
  while (Date.now() < deadline) {
    await checkBatchControl();
    const candidates = [...document.images]
      .filter(image => image.complete && image.naturalWidth >= 400 && image.naturalHeight >= 250)
      .filter(image => !oldSources.has(image.currentSrc || image.src));
    if (candidates.length) {
      const best = candidates.sort((a, b) => b.naturalWidth * b.naturalHeight - a.naturalWidth * a.naturalHeight)[0];
      const src = best.currentSrc || best.src;
      if (generating()) {
        generationSeen = true;
        stableCandidate = src;
        idleSince = 0;
      } else if (stableCandidate !== src) {
        stableCandidate = src;
        idleSince = Date.now();
      } else if (!idleSince) {
        idleSince = Date.now();
      } else if (Date.now() - idleSince >= (generationSeen ? 5000 : 15000)) {
        return src;
      }
    } else {
      stableCandidate = null;
      idleSince = 0;
    }
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  throw new Error(messageText("Готовое изображение не появилось за 15 минут.", "No completed image appeared within 15 minutes."));
}

function assistantMessages() {
  return [...document.querySelectorAll('[data-message-author-role="assistant"]')]
    .filter(node => node.getClientRects().length);
}

async function waitForTextResponse(previousMessages) {
  const deadline = Date.now() + 15 * 60 * 1000;
  let generationSeen = false, lastText = "", stableSince = 0;
  while (Date.now() < deadline) {
    await checkBatchControl();
    const fresh = assistantMessages().filter(node => !previousMessages.has(node));
    const latest = fresh[fresh.length - 1];
    const text = latest?.innerText?.trim() || "";
    if (generating()) {
      generationSeen = true;
      stableSince = 0;
    } else if (text) {
      if (text !== lastText) {
        lastText = text;
        stableSince = Date.now();
      } else if (stableSince && Date.now() - stableSince >= (generationSeen ? 1800 : 12000)) {
        return text;
      }
    }
    await new Promise(resolve => setTimeout(resolve, 800));
  }
  throw new Error(messageText("Ответ не появился за 15 минут.", "No finished text response appeared within 15 minutes."));
}

function safePathPart(value) {
  return String(value || "").replace(/[\\/:*?"<>|]/g, "_").replace(/^\.+|\.+$/g, "").trim();
}

function downloadPath(job) {
  const parts = String(job.path || "").split(/[\\/]/).filter(Boolean).map(safePathPart).filter(Boolean);
  parts.push(safePathPart(job.filename));
  return parts.join("/");
}

async function updateState(values) {
  const { batchState = {} } = await chrome.storage.local.get("batchState");
  await chrome.storage.local.set({ batchState:{ ...batchState, ...values, updatedAt:Date.now() } });
}

async function runBatch() {
  if (batchRunning) return;
  batchRunning = true;
  batchPaused = false;
  batchStopRequested = false;
  try {
    const { batchJobs = [], batchState = {}, language = "ru" } = await chrome.storage.local.get(["batchJobs", "batchState", "language"]);
    batchLanguage = language === "en" ? "en" : "ru";
    if (!batchJobs.length) throw new Error(messageText("В очереди нет промптов.", "There are no prompts in the queue."));
    let completed = 0;
    for (let index = 0; index < batchJobs.length; index++) {
      await checkBatchControl();
      const job = batchJobs[index];
      await updateState({
        status:"running", index:index + 1, completed, total:batchJobs.length,
        current:job.filename, error:"", mode:job.mode
      });
      const input = await waitForComposerReady();
      const oldImages = job.mode === "image" ? imageSnapshot() : null;
      const oldMessages = job.mode === "text" ? new Set(assistantMessages()) : null;
      setComposerText(input, job.prompt);
      const send = await waitForSendReady();
      await checkBatchControl();
      send.click();

      let result;
      if (job.mode === "text") {
        const responseText = await waitForTextResponse(oldMessages);
        result = await chrome.runtime.sendMessage({
          type:"DOWNLOAD_TEXT",
          text:responseText,
          language:batchLanguage,
          filename:downloadPath(job)
        });
      } else {
        const imageUrl = await waitForImage(oldImages);
        result = await chrome.runtime.sendMessage({
          type:"DOWNLOAD_IMAGE",
          url:imageUrl,
          language:batchLanguage,
          filename:downloadPath(job)
        });
      }
      await checkBatchControl();
      if (!result?.ok) {
        throw new Error(messageText("Не удалось сохранить " + job.filename + ": ", "Could not save " + job.filename + ": ") + (result?.error || messageText("ошибка загрузки", "download failed")));
      }
      completed++;
      await updateState({ status:"running", index:index + 1, completed, total:batchJobs.length, current:job.filename, error:"" });
      await batchDelay(1200);
    }
    await updateState({ status:"done", index:batchJobs.length, completed:batchJobs.length, total:batchJobs.length, current:"", error:"" });
  } catch (error) {
    const { batchState = {} } = await chrome.storage.local.get("batchState");
    if (error?.name === "BatchStopped" || batchStopRequested) {
      await updateState({ status:"stopped", current:"", error:"", completed:batchState.completed || 0 });
    } else {
      await updateState({ status:"error", error:error.message || String(error), completed:batchState.completed || 0 });
    }
  } finally {
    batchRunning = false;
    batchPaused = false;
    batchStopRequested = false;
  }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === "START_BATCH") {
    runBatch();
    return;
  }
  if (message?.type === "PAUSE_BATCH" || message?.type === "RESUME_BATCH") {
    if (!batchRunning) { sendResponse?.({ ok:false, error:"No queue is running." }); return; }
    batchPaused = message.type === "PAUSE_BATCH";
    updateState({ status:batchPaused ? "paused" : "running" })
      .then(() => sendResponse?.({ ok:true }))
      .catch(error => sendResponse?.({ ok:false, error:error.message || String(error) }));
    return true;
  }
  if (message?.type === "STOP_BATCH") {
    if (!batchRunning) { sendResponse?.({ ok:false, error:"No queue is running." }); return; }
    batchStopRequested = true;
    batchPaused = false;
    stopCurrentGeneration();
    updateState({ status:"stopping" })
      .then(() => sendResponse?.({ ok:true }))
      .catch(error => sendResponse?.({ ok:false, error:error.message || String(error) }));
    return true;
  }
});
