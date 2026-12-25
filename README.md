# AVR Workbench 2.2

Статическая версия исходного прототипа.

- index.html — интерфейс
- styles.css — оформление
- app.js — логика и встроенные прошивки

## Публикация
Загрузите содержимое этой папки в корень репозитория GitHub. В Settings → Pages выберите Deploy from a branch, main, / (root). После публикации используйте выданный HTTPS-адрес.

## Tilda
Добавьте блок HTML (T123) и вставьте код из tilda-embed.txt, заменив YOUR-ACCOUNT и YOUR-REPO на реальные значения. Опубликуйте страницу. Проверьте запуск, звук, загрузку HEX и сохранение JSON.

Обновление: измените файлы в репозитории и дождитесь публикации Pages. Tilda менять не нужно, если URL неизменен.

Ограничение: функциональное ядро сохранено без изменений; это не полный аппаратный эмулятор AVR.

## 2.3.0-alpha — Foundation, patch 1

Run `node tests/core.test.cjs` from the project root (no dependencies).
CPU and HEX parser extracted into classic scripts sharing state with app.js; this is an intermediate architecture, not independent CPU instances. Tests exercise actual extracted CPU code with a simplified GPIO fixture. No reference AVR comparison or browser regression test yet. Instruction-count pacing is not hardware clock timing. The component model and ASM editor remain unchanged. Deploy to a development branch first.

### Foundation 02
Instruction cycle counter for supported instructions; scheduler remains instructions/s. Stack call/return bounds and exact bit instruction trace labels.

## 2.4 alpha.1 — Workspace
Near-black interface, separate firmware and component panels, schematic controls, debugger tabs.

### Workspace 02 — 2.4.0-alpha.2
Visible simulation status, instruction and cycle counters, live device controls above the schematic.

## Assembly 2.5 alpha.1
Local two-pass subset assembler, ASM editor, syntax highlighting, import/export. No includes, macros or arithmetic expressions. JSON still stores HEX, not ASM.

## Engine 01 — verification
Run `node --test tests/*.test.cjs` for regression and fixed opcode vectors. Run `node tests/verify-gnu.cjs` with GNU AVR binutils (`avr-as`, `avr-ld`, `avr-objcopy`) on PATH for independent comparison on ATtiny2313. The GNU test uses the shared syntax subset, not AVRASM directives. It compares linked Flash bytes, not HEX formatting. This is not full ISA certification or CPU execution validation.
