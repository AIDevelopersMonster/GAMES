# GAMES — KONTAKTS / KonSol

Единый репозиторий игровых проектов, разработанных совместно человеком и ИИ. Игровые реализации разделены по платформам; проект и его исходники хранятся в отдельной папке.

| Направление | Проекты | Статус |
| --- | --- | --- |
| [FPGA](FPGA/README.md) | [KonSol-RetroStation](FPGA/KonSol-RetroStation/README.md) | Перенесён исходный проект целиком, со всеми семью FPGA-профилями |
| [MCU](MCU/README.md) | Snake, Arkanoid, Flappy Bird и другие микроконтроллерные игры | Каталог ссылок; перенос исходников отдельно |
| [SBC](SBC/README.md) | Игры для одноплатных компьютеров | Зарезервировано |
| [WEB](WEB/README.md) | BUBBLE-9, CONTRACT-9, SALVAGE-9, SET-9, SET-9 Factory, MARBLE FACTORY | Шесть автономных HTML-сборок; MARBLE FACTORY — минимальный образовательный прототип |
| [WINDOWS](WINDOWS/README.md) | HELLSHIFT | Подготовлена папка; пакет ещё не импортирован |

## Игровой портал

[Открыть KONTAKTS GAMES](https://aidevelopersmonster.github.io/GAMES/) — BUBBLE-9, CONTRACT-9, SALVAGE-9, SET-9, SET-9 Factory и MARBLE FACTORY. Публикация браузерных игр использует существующий Pages workflow и не меняет FPGA-источники.

## FPGA console

[Исходники WebUSB / Web Serial-консоли](FPGA/KonSol-RetroStation/docs/console/README.md). Публикация Pages через сохранённый workflow. Адрес консоли после переименования: https://aidevelopersmonster.github.io/GAMES/console/ . Доступность зависит от развёртывания Pages.

## Правила хранения

- Один проект — одна папка, с README, исходниками, тестами и лицензиями/атрибуцией.
- Рабочие GitHub Actions находятся в корневой `.github/workflows/`; исторические workflow внутри FPGA-проекта сохранены без изменения.
- Не переносить сторонние исходники или ресурсы до проверки лицензии.
- Статусы разработки, автоматических тестов, реальной приёмки и публикации отмечаются отдельно.

## История

KonSol-RetroStation основан 26.10.2026. Исходное дерево перед миграцией: `76054c39815024743e7a46fc7bd2c0f0387ac810`. Исходный commit: `e2e90087fc03a965febff6e4ad2b68a6f1a0b5b3`. Резервная ветка: `backup/pre-games-migration`.
