CSV Prompt Queue — Microsoft Edge

РУССКАЯ ВЕРСИЯ
================
По умолчанию интерфейс русский. Переключатель RU/EN находится сверху.
Расширение открывается в боковой панели Edge. Оно отправляет промпты по одному
в ChatGPT, открытый в активной вкладке, и сохраняет готовые результаты.

Форматы файлов
--------------
CSV: первая строка — заголовки, далее одна строка на промпт. Нужен столбец
prompt; понимаются также «промпт», «текст» и «запрос». Необязательные столбцы:
filename для имени результата и path для относительного пути. Поддерживаются
разделители-запятые, точка с запятой и табуляция. CSV рекомендуется сохранять
в UTF-8. Если значение содержит запятую или кавычки, обрамите его двойными
кавычками; внутренние кавычки удваивайте.

XLSX: используются заголовки первой строки первого листа. Нужен столбец
prompt; столбцы filename и path необязательны.

TXT: один непустой ряд — один промпт. Заголовок не нужен.

JSON: массив строк, массив объектов с полем prompt или объект с массивом
prompts, items либо rows. В объектах также можно передавать filename и path.

Пути и имена
------------
Любой путь относительный и считается от стандартной папки Downloads
(«Загрузки»). Например, LED/MAX сохранит файл в Downloads/LED/MAX. Не вводите
абсолютные пути вроде C:\Users\Name или /Users/name и не используйте сегмент
.. Путь можно взять из выбранного столбца для каждой строки либо указать одну
подпапку Downloads для всей очереди.

В режиме Text to Image сохраняются изображения. В режиме Text to Text ответы
сохраняются в TXT. Если столбца filename нет, имена создаются автоматически.

Установка и обновление
----------------------
1. Распакуйте архив в постоянную папку.
2. Откройте edge://extensions и включите режим разработчика.
3. Нажмите «Загрузить распакованное» и выберите папку edge-gpt-image-batch.
4. При обновлении нажмите Reload у расширения и обновите вкладку ChatGPT.
5. Откройте chatgpt.com, нажмите значок расширения и используйте боковую панель.
6. Выберите режим и файл, задайте сохранение и нажмите «Твори магию».

Держите вкладку ChatGPT открытой, пока выполняется очередь. Изменения интерфейса
ChatGPT, ограничения аккаунта и скорость генерации могут повлиять на обработку.


ENGLISH VERSION
================
The interface defaults to Russian. Use the RU/EN switch at the top to change
languages. The extension opens in Edge's side panel, sends prompts one at a
time to ChatGPT in the active tab, and saves the generated results.

File formats
------------
CSV: the first row contains headers; each following row contains one prompt.
A prompt column is required. Optional filename and path columns set the output
name and relative save path. Comma, semicolon, and tab delimiters are supported.
UTF-8 is recommended. Enclose values containing commas or quotes in double
quotes, and double any quote inside a value.

XLSX: reads the first worksheet, using its first row as headers. A prompt column
is required; filename and path columns are optional.

TXT: one non-empty line equals one prompt. No header is needed.

JSON: an array of strings, an array of objects with a prompt field, or an object
containing a prompts, items, or rows array. Objects may also include filename
and path.

Paths and filenames
-------------------
Paths are relative to the browser's Downloads folder. For example, LED/MAX
saves to Downloads/LED/MAX. Do not enter absolute paths such as C:\Users\Name
or /Users/name, and do not use a .. path segment. Choose a path column to set a
folder per row, or enter one Downloads subfolder for the whole queue.

Text to Image saves generated images. Text to Text saves responses as TXT files.
When no filename column is provided, the extension creates names automatically.

Install or update
-----------------
1. Extract the archive to a permanent folder.
2. Open edge://extensions and enable Developer mode.
3. Select Load unpacked and choose the edge-gpt-image-batch folder.
4. To update, select Reload for the extension and refresh the ChatGPT tab.
5. Open chatgpt.com, click the extension icon, and use its side panel.
6. Choose a mode and file, set the save destination, then select Do Magic.

Keep the ChatGPT tab open while the queue runs. ChatGPT interface changes,
account limits, and generation speed can affect processing.
