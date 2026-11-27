# CSV-Prompt-Queue
Это расширение для браузера (Edge/Chrome), которое автоматизирует работу с ChatGPT: берёт список промптов из CSV-файла, по очереди вставляет их в поле ввода ChatGPT, отправляет, ждёт, пока сгенерируется картинка, и автоматически скачивает её с нужным именем и в нужную папку.

# 📖 Гайд по установке / Installation Guide

## 🇷🇺 Русский

# CSV Prompt Queue

Расширение для браузера (Chrome / Edge), которое читает промпты из CSV-файла, по очереди отправляет их в ChatGPT и автоматически скачивает сгенерированные изображения в папки, указанные в CSV.

## Возможности

- Последовательная пакетная отправка промптов в ChatGPT
- Автоматическое определение нового сгенерированного изображения
- Сохранение картинок с заданным именем и относительным путём (внутри папки «Загрузки»)
- Интерфейс в боковой панели
- Работает в Chrome и Microsoft Edge (Manifest V3)

## Установка (Load unpacked)

1. Скачай или склонируй репозиторий в **постоянную папку** на компьютере.
2. Открой `chrome://extensions/` (или `edge://extensions/`).
3. Включи **Режим разработчика**.
4. Нажми **«Загрузить распакованное»** и выбери папку, где лежит `manifest.json`.
5. Открой `https://chatgpt.com/` и закрепи расширение на панели.

## Формат CSV

UTF-8, заголовки `prompt, filename, path` (поддерживаются также русские `промпт, имя_файла, путь`). Порядок колонок любой.

```csv
prompt,filename,path
"Создай реалистичное изображение леса",forest_01.png,LED/MAX
"Создай реалистичное изображение города",city_02.png,LED/MID
```

- `path` — **относительный** путь внутри стандартной папки «Загрузки». Абсолютные пути и `..` запрещены.
- Пустой `path` — сохранение прямо в «Загрузки».

## Использование

1. Открой `https://chatgpt.com/` и начни новый чат.
2. Открой боковую панель расширения.
3. Выбери CSV-файл и нажми **Run**.
4. **Не закрывай вкладку ChatGPT** до окончания обработки.

## Примечания

- Интерфейс ChatGPT часто меняется — селекторы могут потребовать обновления.
- Скорость зависит от лимитов аккаунта и свободного места на диске.
- Не связано с OpenAI.

---

## 🇬🇧 English

# CSV Prompt Queue

A browser extension (Chrome / Edge) that reads prompts from a CSV file, sends them to ChatGPT one by one, and automatically downloads the generated images to the folders specified in the CSV.

## Features

- Sequential batch sending of prompts to ChatGPT
- Automatic detection of the newly generated image
- Saves images with a custom filename and relative folder path (inside the Downloads folder)
- Side panel UI
- Works in Chrome and Microsoft Edge (Manifest V3)

## Installation (Load unpacked)

1. Download or clone this repository into a **permanent folder** on your computer.
2. Open `chrome://extensions/` (or `edge://extensions/`).
3. Enable **Developer mode**.
4. Click **Load unpacked** and select the folder containing `manifest.json`.
5. Open `https://chatgpt.com/` and pin the extension to the toolbar.

## CSV format

UTF-8, with headers `prompt, filename, path` (Russian headers `промпт, имя_файла, путь` are also supported). Column order doesn't matter.

```csv
prompt,filename,path
"Create a realistic image of a forest",forest_01.png,LED/MAX
"Create a realistic image of a city",city_02.png,LED/MID
```

- `path` is **relative** to the standard Downloads folder. Absolute paths and `..` are forbidden.
- Empty `path` saves directly into Downloads.

## Usage

1. Open `https://chatgpt.com/` in a new chat.
2. Open the extension side panel.
3. Choose a CSV file and click **Run**.
4. **Keep the ChatGPT tab open** until the batch finishes.

## Notes

- The ChatGPT UI changes often — selectors may need updating.
- Batch speed depends on your ChatGPT limits and available disk space.
- Not affiliated with OpenAI.
