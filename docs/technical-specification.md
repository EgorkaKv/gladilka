# Technical Specification

## 1. Стек технологий

Язык: TypeScript.
Движок: Phaser 3 (v3.80+).
Сборщик: Vite.
Физика: Arcade Physics.
Деплой: Vercel.

## 2. Конфигурация Дисплея (Display & Scaling)

Используем стратегию Low Resolution + Integer Scaling для pixel-perfect картинки.
Базовое разрешение (Viewport): 640 x 360 (Соотношение 16:9).
Scale Mode: Phaser.Scale.FIT.
Centering: Phaser.Scale.CENTER_BOTH.
Orientation: Force Landscape (через CSS/JS предупреждение).
Rendering: pixelArt: true (отключить сглаживание).

## 3. Размеры и Сетка (Grid System)

Tile Size: 16x16 px.
Grid Size: 40 тайлов (ширина) x 22.5 тайлов (высота).
Player Dimensions:
Visual Sprite: ~24x24 px (или до 32x32 px).
Physics Body (Hitbox): 12 px (ширина) x 14 px (высота).
Offset: Центрирован по низу спрайта.
Crouch Body: 12 px (ширина) x 7 px (высота).

## 4. Архитектура Проекта

### 4.1. Ввод (Input Abstraction)

Не использовать cursors.left.isDown напрямую в коде игрока.
Создать класс InputManager:
Поддерживает: Keyboard (WASD/Arrows), Touch (Virtual Joystick плагин).
Экспортирует состояние: { left: boolean, right: boolean, jump: boolean, crouch: boolean }.

### 4.2. Физика и Игрок (PlayerController)

Класс Player наследует Phaser.Physics.Arcade.Sprite.
Параметры (примерные, требуют тюнинга):
- Gravity Y: 1500 (высокая гравитация для резкости).
- Velocity X: 200.
- Jump Velocity Y: -400.
Особенности: Реализовать State Machine (Idle, Run, Jump, Fall, Crouch) для управления анимациями и хитбоксами.

### 4.3. Карта и Уровни

Использовать Tiled Map Editor.
Экспорт в JSON.

Слои (Layers):
- Background (Декор).
- World (Коллизии - стены/пол).
- Traps (Объекты ловушек).
- Objects (Точки спавна, чекпоинты, триггеры).

Custom Properties в Tiled:
Для ловушек использовать свойство type (например, spike, falling_block) для парсинга в коде.

### 4.4. Камера (Room System)

Использовать this.cameras.main.setBounds.
При выходе игрока за пределы текущего Bounds:
Pause Physics.
Tween Camera Scroll (x + 640).
Move Player (teleport to edge).
Resume Physics.

## 5. Ассеты

Графика: Генерировать процедурные текстуры ( this.make.graphics ) на этапе прототипа, затем заменить на спрайты.
Аудио: Пока не требуется.