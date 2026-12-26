# Handcha

Встраиваемый веб-компонент с проверкой жестами. Эмми просит показать четыре разных жеста из шести. На первом и третьем шаге нужно смотреть прямо, на остальных — повернуть голову влево и вправо в случайном порядке. Жест и положение головы нужно удерживать вместе 500 мс. Если в кадре нет ровно одного лица в течение 1,5 секунды, проверка начинается заново. Распознавание работает в браузере с помощью MediaPipe и WebAssembly.

[Попробовать в Пиксипете](https://moodypet.militska.ru/#login) — нажмите «Я не робот». Вводить почту и секретную фразу для демонстрации не нужно.

**Это прототип.** Результат существует только в браузере. Для реальной авторизации нужна независимая серверная проверка. Нельзя доверять свойству verified на сервере.

## Эмми

Мятная аксолотлиха Эмми — маскот Handcha. В виджете её рисует [emmy.js](src/mascot/emmy.js). На рисунке ниже — шесть эскизов для будущих реакций.

![Эмми машет лапкой, показывает жест победы, прыгает от радости, хмурится, прячется за хвостом и спит](docs/emmy.png)

## Структура проекта

| Путь | Содержимое |
| --- | --- |
| [src/widget/](src/widget/) | Веб-компонент, HTML-шаблон и стили виджета |
| [src/recognition/](src/recognition/) | Загрузка MediaPipe, определение поворота головы и последовательность жестов |
| [src/mascot/](src/mascot/) | Отрисовка Эмми для виджета и демо |
| [index.html](index.html) и [demo/](demo/) | Страница демо, её скрипт и стили |
| [public/](public/) | Модели и файлы WebAssembly, которые Vite копирует в сборку |
| [tests/](tests/) | Тесты логики проверки |
| [docs/](docs/) | Иллюстрации для документации |

## Запуск

Выполните `npm ci`, затем `npm run dev`. Откройте http://127.0.0.1:5173/. Команда `npm run build` создаёт dist с демонстрационной страницей и виджетом.

Для запуска тестов выполните `npm test`.

## Встраивание

Разместите содержимое dist (или распакованного архива) на сайте в каталоге /handcha/ с HTTPS. Сохраните структуру каталогов assets и wasm, файлы handcha.js и обе модели gesture.task и face_landmarker.task. Раздавайте .wasm с типом application/wasm. Для демонстрации откройте /handcha/index.html.

Пример для существующей формы

```html
<form>
  <handcha-captcha></handcha-captcha>
  <button id="continue" disabled>Продолжить</button>
</form>
<script type="module">
  import '/handcha/handcha.js'
  const widget = document.querySelector('handcha-captcha')
  const button = document.querySelector('#continue')
  widget.addEventListener('change', () => {
    button.disabled = !widget.verified
  })
  widget.closest('form').addEventListener('reset', () => widget.reset())
</script>
```

Вызовите widget.reset() после использования результата. Тема наследуется от CSS color-scheme. Модель запускается локально после разрешения на камеру.

## Модели

[MediaPipe Face Landmarker, версия 1](https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task) хранится в `public/face_landmarker.task`. Для оценки поворота используется матрица трансформации лица. Распознавание мимики отключено.

В репозиторий включена [MediaPipe Gesture Recognizer, версия 1](https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task) в файле `public/gesture.task`. Скрипт `npm run assets` копирует WebAssembly из пакета `@mediapipe/tasks-vision` перед запуском и сборкой.

Подробнее об определении ключевых точек руки читайте в [руководстве Google по MediaPipe Hand Landmarker для Python](https://developers.google.com/edge/mediapipe/solutions/vision/hand_landmarker?tab=Python&utm_source=chatgpt.com).
