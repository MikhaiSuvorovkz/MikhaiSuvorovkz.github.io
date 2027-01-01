# AGENTS.md

Рабочие правила для этого репозитория.

## Назначение

Этот репозиторий содержит GitHub Pages сайт для игры `Wild Horse Simulator Family 3D`
(`magic.horse.simulator.free.sim.games.kids`).

Сайт используется для:

- главной страницы игры;
- `app-ads.txt`;
- политики конфиденциальности.

## Канонические URL

- Сайт: `https://mikhaisuvorovkz.github.io/`
- Privacy Policy: `https://mikhaisuvorovkz.github.io/privacy-policy/`
- Cyberbeat: `https://mikhaisuvorovkz.github.io/cyberbeat/`
- Cyberbeat Privacy Policy: `https://mikhaisuvorovkz.github.io/cyberbeat/privacy-policy/`
- Skymane: Horse & Pegasus Sim (бывший Forest Horse Simulator) Privacy Policy: `https://mikhaisuvorovkz.github.io/skymane/privacy-policy/`
- Общая политика игр UNIMIX STUDIO (для новых/неопубликованных игр без своей политики): `https://haenphi.com/unimix-studio/privacy-policy/`
- Winter Horse Simulator (`winter.horse.simulator.free.sim.games.kids`) Privacy Policy: `https://haenphi.com/winter-horse-simulator/privacy-policy/`
- Deer Simulator Christmas (`xmas.deer.christmas.simulator.family.happynewyear.santa`) Privacy Policy: `https://haenphi.com/deer-simulator-christmas/privacy-policy/`
- Wolf vs Tiger Simulator (`unimix.studio.wolf.vs.tiger.simulator.wild.animals`) Privacy Policy: `https://haenphi.com/wolf-vs-tiger-simulator/privacy-policy/`
- Unicorn Simulator Family (`com.free.simulator.game.unicorn.family.sim.magic.horse.world.adventure`) Privacy Policy: `https://haenphi.com/unicorn-simulator-family/privacy-policy/`
- Unicorn Christmas Simulator (`xmas.unicorn.christmas.simulator.family.happynewyear.santa`) Privacy Policy: `https://haenphi.com/unicorn-christmas-simulator/privacy-policy/`
- Halloween Horse Simulator (`halloween.horse.simulator.free.sim.games.kids`) Privacy Policy: `https://haenphi.com/halloween-horse-simulator/privacy-policy/`
- Stick Fighting Online: Stickman Battle (`stick.fighting.online.stickman.battle.multicraft`) Privacy Policy: `https://haenphi.com/stick-fighting-online/privacy-policy/`
  Standalone bilingual (EN/RU) HTML. Source of truth: `Play_Readiness/privacy-policy/index.html` in the StickamFighitng Unity project; update there and copy here.
- app-ads.txt: `https://mikhaisuvorovkz.github.io/app-ads.txt`
- Google Play: `https://play.google.com/store/apps/details?id=magic.horse.simulator.free.sim.games.kids`

## Публикация на haenphi.com

- Сайт публикуется на `https://haenphi.com/` workflow-ом `.github/workflows/deploy-haenphi.yml`
  на каждый push в `main`: Jekyll 4 собирает `_site/`, rsync заливает его на VPS в
  `/opt/haenphi-site/public`, Caddy отдаёт эту папку как статику.
- Деплой включается переменной репозитория `ENABLE_HAENPHI_DEPLOY=true`. Нужны переменные
  `HAENPHI_SERVER_HOST`, `HAENPHI_SERVER_PORT`, `HAENPHI_SERVER_USER`, `HAENPHI_SSH_KNOWN_HOSTS`
  и секрет `HAENPHI_SITE_DEPLOY_SSH_KEY` (ключ на сервере ограничен `rrsync` только этой папкой).
- Сборка идёт с `--strict_front_matter`: значения во front matter с двоеточием брать в кавычки,
  иначе деплой упадёт.
- `AGENTS.md`, `README.md` и `docs/` в сборку не попадают (`exclude` в `_config.yml`).
- Пути на сайте только абсолютные от корня (`/assets/...`), без `site.url`/`baseurl`.

## Что уже сделано

- Репозиторий создан и опубликован как `MikhaiSuvorovkz/MikhaiSuvorovkz.github.io`.
- Главная страница собрана в `index.html`.
- Политика конфиденциальности собрана в `privacy-policy.md` через Jekyll layout.
- `app-ads.txt` лежит в корне сайта: список Appodeal (оба аккаунта), строки `google.com` в нём есть.
  Старая строка AdMob `pub-5851292782907536` убрана коммитом «fix: update AdMob publisher ID».
- Hero-изображение лежит в `assets/horse-family-hero.png`.

## Структура

- `index.html` - главная страница.
- `privacy-policy.md` - политика конфиденциальности.
- `_layouts/default.html` - layout для Markdown-страниц.
- `_config.yml` - настройки Jekyll/GitHub Pages.
- `app-ads.txt` - файл для проверки рекламных seller-ов.
- `assets/` - стили и изображения.
- `docs/` - проектная документация.

## Новый сайт Haenphi (с 2026-12-06)

- Главная `index.html`, страницы игр `/<slug>/index.html` (deer, skymane, wolf, bear, snow-leopard,
  horse, fox, panther; у Cyberbeat своя старая страница `/cyberbeat/`), `/privacy/` (список политик),
  `404.html`. Все они на layout `_layouts/site.html`, разметку рисует `assets/site/site.js`.
- Каталог игр: `_data/games.json` (формат согласован с админкой: slug, name, order, visible, badge
  hot/update/new/null, icon, cover, shots, stores{googlePlay,appStore,ruStore,appGallery,amazon,web},
  privacyUrl, texts{en,ru,es,pt,fr,id,tr,de,it,bg:{description,why,note,news}}). Публикуется как `/games.json`.
  С 2026-12-06 сайт берёт каталог из админки: `_data/site.json` → `catalogApi` = `/client-api/site/games`.
  Сначала показывается встроенная копия из `_data/games.json`, потом её подменяет свежая из админки.
  Страницы `/<slug>/` статичные: при новом slug в админке нужна папка `<slug>/index.html`.
- Тексты интерфейса на 10 языках: `_data/i18n.json`; язык: `?lang=`, потом выбор пользователя, потом
  язык браузера, иначе EN. Нет перевода → EN.
- Турецкого и индонезийского в админке пока нет: их тексты игр сайт берёт из `_data/games.json`, пока
  английский текст в админке совпадает с английским там же (`builtInText` в `site.js`), иначе показывает EN.
- Политики и `/skymane/support/` на языках игры (en, ru, es, pt, fr, tr, id): каждый язык — свой
  `<article id="xx" lang="xx">`, показывает нужный `assets/site/lang-switch.js` (`#xx`, `?lang=`, выбор на сайте,
  язык браузера, иначе EN). Меняется смысл политики — править все языки и дату в каждом.
  Только EN/RU: Cyberbeat и Stick Fighting Online, их страницы копируются из Unity-проектов.
- Контакты и соцсети: `_data/site.json` (пустая ссылка соцсети не показывается).
- С 2026-12-06 оформление, тексты, контакты/соцсети и ссылки внизу сайта Ксения меняет в админке
  (раздел «Сайт haenphi.com»). Сайт берёт опубликованные настройки из `settingsApi`
  (`/client-api/site/settings`) и накладывает их поверх `_data/site.json` и `_data/i18n.json`
  (`applySettings` в `assets/site/site.js`); последние настройки кэшируются в localStorage `hp-set`.
  `?preview=1` во фрейме админки: сайт принимает черновик через postMessage только от
  https://promoforge.haenphi.com. Подробно: docs/site-settings.md в репозитории PromoForge.
- app-ads.txt тоже правится в админке; файл в репозитории остаётся запасным (его отдаёт Caddy,
  пока в админке ничего не сохраняли или API не отвечает).
- Картинки и шрифты (Inter, Manrope, OFL) лежат локально в `assets/site/`.
- Страница для издателей `/partners/`: показывает игры, у которых в каталоге есть `stores.web` (WebGL),
  иначе карточку «Скоро будут ещё игры». Форма заявки шлёт `POST /client-api/site/partner-request`;
  если API не ответил, открывает письмо (mailto) на `contacts.partnersEmail` или общую почту.
- Главная игра наверху: настройка `home.heroGame` (slug) из админки; пусто → первая с NEW.
- Клик по почте (внизу и на /partners/) открывает окошко «Напиши нам»: имя, почта для ответа, сообщение, «Отправить» → POST /client-api/site/contact (приходит в админку «Сайт → Издатели» и в Telegram; на сайте не писать, куда уходит). Если API не ответил — открывается mailto. Ниже адрес и «Скопировать».
- Адреса политик и `app-ads.txt` не трогать: они указаны в сторах.

## Правила изменений

- `app-ads.txt` держать в корне репозитория.
- Формат строк в `app-ads.txt` не ломать.
- Если меняется набор рекламных сетей, обновлять файл по исходному шаблону и отдельно сохранять AdMob строку.
- Если добавляется новая игра, заводить для нее отдельную страницу и отдельную политику, если у игры свой package name или отдельный лендинг.
- После любых правок проверять, что корень сайта, `privacy-policy/` и `app-ads.txt` отдают `200`.
- Страницу `cyberbeat/privacy-policy/index.html` руками не править: это побайтовая копия
  файла, который генерируется в Unity-проекте `Cyberbeat` из игровой локализации
  (`python3 -I tools/privacy/build_privacy_page.py`, результат в
  `Documentation/Privacy/privacy-policy.html`). Обновление политики - перегенерировать там
  и скопировать файл сюда, чтобы текст в игре и на сайте совпадал.
- Не делать лишний рефакторинг без задачи.

## Рабочий порядок

1. Править содержимое в минимальном scope.
2. Проверять локально или через GitHub Pages, что ссылки открываются.
3. Если меняются публичные URL, обновлять документацию вместе с сайтом.
4. При добавлении новой игры фиксировать ее package name, Play URL, privacy URL и рекламные требования.
5. Если пользователь просит что-либо добавить на сайт, после завершения правок сразу закоммитить и запушить изменения, дождаться завершения GitHub Actions и проверить опубликованный сайт. Для работы с GitHub Actions можно использовать GitHub CLI (`gh`).
