(function () {
  function bauble(color, cap) {
    return (
      '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="29" y="5" width="6" height="8" rx="1.5" fill="' + cap + '"/>' +
      '<path d="M22 14h20" stroke="' + cap + '" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="32" cy="38" r="20" fill="' + color + '"/>' +
      '<ellipse cx="24" cy="30" rx="5" ry="8" fill="#fff" opacity="0.38"/>' +
      '<path d="M16 42c7 5 25 5 32 0" stroke="#fff" stroke-width="2" fill="none" opacity="0.4"/>' +
      "</svg>"
    );
  }

  var catalog = [
    { id: "ball-red", name: "Красный шар", svg: bauble("#e24b4b", "#c9a15b") },
    { id: "ball-gold", name: "Золотой шар", svg: bauble("#f0c14a", "#c9a15b") },
    { id: "ball-blue", name: "Голубой шар", svg: bauble("#5eb0e8", "#c9a15b") },
    { id: "ball-pink", name: "Розовый шар", svg: bauble("#f3a0c0", "#c9a15b") },
    { id: "ball-green", name: "Зелёный шар", svg: bauble("#3faf72", "#c9a15b") },
    { id: "ball-silver", name: "Серебряный шар", svg: bauble("#d5dee8", "#c9a15b") },
    {
      id: "bow",
      name: "Бантик",
      svg:
        '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M32 30C20 14 6 18 8 32c8 2 16 0 24-2z" fill="#e24b4b"/><path d="M32 30C44 14 58 18 56 32c-8 2-16 0-24-2z" fill="#e24b4b"/><path d="M32 34C20 50 6 46 8 32c8-2 16 0 24 2z" fill="#c93b45"/><path d="M32 34C44 50 58 46 56 32c-8-2-16 0-24 2z" fill="#c93b45"/><circle cx="32" cy="32" r="6" fill="#f2c14d"/></svg>'
    },
    {
      id: "gift",
      name: "Подарочек",
      svg:
        '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="26" width="44" height="30" rx="4" fill="#e24b4b"/><rect x="8" y="18" width="48" height="12" rx="3" fill="#c93b45"/><rect x="28" y="18" width="8" height="38" fill="#f2c14d"/><path d="M32 18c-8-12-20-4-12 2 6 4 12 0 12-2z" fill="#f2c14d"/><path d="M32 18c8-12 20-4 12 2-6 4-12 0-12-2z" fill="#e2b13a"/></svg>'
    },
    { id: "star", name: "Звёздочка", svg: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><polygon points="32,4 39,24 60,24 43,36 50,56 32,44 14,56 21,36 4,24 25,24" fill="#ffd15c"/><polygon points="32,14 36,25 48,25 38,32 42,44 32,37 22,44 26,32 16,25 28,25" fill="#fff4c8"/></svg>' },
    { id: "cane", name: "Карамель", svg: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M40 10c8 0 14 6 14 14v28" stroke="#e24b4b" stroke-width="10" fill="none" stroke-linecap="round"/></svg>' },
    { id: "sock", name: "Носок", svg: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M18 8h22v24l10 8c6 5 4 16-6 16H30c-10 0-16-8-14-16l2-6V8z" fill="#e24b4b"/><rect x="18" y="8" width="22" height="12" rx="3" fill="#fff"/></svg>' },
    { id: "bell", name: "Колокольчик", svg: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M16 42c2-16 8-24 16-24s14 8 16 24H16z" fill="#f0c14a"/><circle cx="32" cy="50" r="4" fill="#c9a15b"/></svg>' },
    { id: "ginger", name: "Пряник", svg: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><circle cx="32" cy="16" r="8" fill="#c6864a"/><rect x="28" y="22" width="8" height="28" rx="4" fill="#c6864a"/><rect x="10" y="26" width="44" height="7" rx="3.5" fill="#c6864a"/></svg>' },
    { id: "flake", name: "Снежинка", svg: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path fill="none" stroke="#7eb6dc" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" d="M32 32L32 8M32 24L26 18M32 24L38 18M32 17L27 13M32 17L37 13M32 8L28.6 11.8M32 8L35.4 11.8M26 18L23.6 19.8M26 18L27.6 15.4M38 18L40.4 19.8M38 18L36.4 15.4M32 32L52.78 20M38.93 28L41.12 19.8M38.93 28L47.12 30.2M44.99 24.5L45.95 18.17M44.99 24.5L50.95 26.83M52.78 20L47.79 18.96M52.78 20L51.19 24.84M41.12 19.8L38.37 18.63M41.12 19.8L44.18 19.89M47.12 30.2L46.77 33.17M47.12 30.2L48.58 27.51M32 32L52.78 44M38.93 36L47.12 33.8M38.93 36L41.12 44.2M44.99 39.5L50.95 37.17M44.99 39.5L45.95 45.83M52.78 44L51.19 39.16M52.78 44L47.79 45.04M47.12 33.8L46.77 30.83M47.12 33.8L48.58 36.49M41.12 44.2L38.37 45.37M41.12 44.2L44.18 44.11M32 32L32 56M32 40L38 46M32 40L26 46M32 47L37 51M32 47L27 51M32 56L35.4 52.2M32 56L28.6 52.2M38 46L40.4 44.2M38 46L36.4 48.6M26 46L23.6 44.2M26 46L27.6 48.6M32 32L11.22 44M25.07 36L22.88 44.2M25.07 36L16.88 33.8M19.01 39.5L18.05 45.83M19.01 39.5L13.05 37.17M11.22 44L16.21 45.04M11.22 44L12.81 39.16M22.88 44.2L25.63 45.37M22.88 44.2L19.82 44.11M16.88 33.8L17.23 30.83M16.88 33.8L15.42 36.49M32 32L11.22 20M25.07 28L16.88 30.2M25.07 28L22.88 19.8M19.01 24.5L13.05 26.83M19.01 24.5L18.05 18.17M11.22 20L12.81 24.84M11.22 20L16.21 18.96M16.88 30.2L17.23 33.17M16.88 30.2L15.42 27.51M22.88 19.8L25.63 18.63M22.88 19.8L19.82 19.89"/><polygon points="32,26.4 36.8,29.2 36.8,34.8 32,37.6 27.2,34.8 27.2,29.2" fill="#e8f6ff" stroke="#9ecceb" stroke-width="1.2"/><circle cx="32" cy="32" r="1.7" fill="#ffffff"/></svg>' },
    { id: "heart", name: "Сердце", svg: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M32 54C14 40 6 30 6 20 6 12 12 8 18 8c6 0 10 4 14 10 4-6 8-10 14-10 6 0 12 4 12 12 0 10-8 20-26 34z" fill="#ef6d8a"/></svg>' },
    { id: "mitten", name: "Варежка", svg: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M16 30c0-8 6-12 12-10l2 4c4-6 12-6 16 0 6 8 8 14 8 22 0 8-6 12-14 12H28c-10 0-16-6-16-14 0-4 2-8 4-10z" fill="#2f8f5b"/></svg>' },
    { id: "fish", name: "Рыбка", src: "ornaments/fish.png" },
    { id: "bird", name: "Птичка", src: "ornaments/bird.png" },
    { id: "butterfly", name: "Бабочка", src: "ornaments/butterfly.png" },
    { id: "swirl", name: "Завиток", src: "ornaments/swirl.png" },
    { id: "thorn", name: "Шипы", src: "ornaments/thorn.png" },
    { id: "flower", name: "Цветок", src: "ornaments/flower.png" },
    { id: "rose", name: "Роза", src: "ornaments/rose.png" },
    { id: "vine", name: "Лоза", src: "ornaments/vine.png" },
    { id: "wreath", name: "Венок", src: "ornaments/wreath.png" },
    { id: "snowflakes", name: "Снежинки", src: "ornaments/snowflakes.png" },
    { id: "lights", name: "Огоньки", src: "ornaments/lights.png" },
    { id: "icicles", name: "Сосульки", src: "ornaments/icicles.png" },
    { id: "axe", name: "Топор", src: "ornaments/axe.png" },
    { id: "mandarin", name: "Мандарин", src: "ornaments/mandarin.png" },
    { id: "chocolates", name: "Конфеты", src: "ornaments/chocolates.png" },
    { id: "basket", name: "Корзина", src: "ornaments/basket.png" },
    { id: "arrow", name: "Стрела", src: "ornaments/arrow.png" },
    { id: "motherboard", name: "Материнка", src: "ornaments/motherboard.png" },
    { id: "noose", name: "Петля", src: "ornaments/noose.png" },
    { id: "gamepad", name: "Геймпад", src: "ornaments/gamepad.png" },
    { id: "dildo", name: "Дилдо", src: "ornaments/dildo.png" },
    { id: "spellbook", name: "Книга", src: "ornaments/spellbook.png" },
    { id: "boxers", name: "Трусы", src: "ornaments/boxers.png" },
    { id: "gpu", name: "Видеокарта", src: "ornaments/gpu.png" },
    { id: "potato", name: "Картошка", src: "ornaments/potato.png" },
    { id: "bra", name: "Бюстгальтер", src: "ornaments/bra.png" },
    { id: "garland", name: "Гирлянда", src: "ornaments/garland.png" },
    { id: "keyboard", name: "Клавиатура", src: "ornaments/keyboard.png" },
    { id: "shawarma", name: "Шаурма", src: "ornaments/shawarma.png" },
    { id: "panties", name: "Трусики", src: "ornaments/panties.png" },
    { id: "herring", name: "Селёдка", src: "ornaments/herring.png" },
    { id: "fire", name: "Огонь", svg: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M33 58c-13 0-20-8-20-19 0-11 8-17 11-28 5 6 6 12 6 12s1-9 8-17c1 12 13 18 13 31 0 12-8 21-18 21z" fill="#ff7a2f"/><path d="M33 54c-7 0-11-5-11-11 0-6 5-10 6-16 3 4 3 8 3 8s1-5 5-10c1 7 7 10 7 17 0 7-4 12-10 12z" fill="#ffd15c"/><path d="M33 50c-3 0-5-2-5-5 0-3 2-5 3-8 1 2 1 4 1 4s1-2 2-5c1 3 3 5 3 8 0 4-2 6-4 6z" fill="#fff4c8"/></svg>' },
    { id: "guitar", name: "Гитара", svg: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M39 8l7 3-3 6-4-2 2 12c6 2 10 8 10 15 0 10-8 16-18 16S15 52 15 42c0-7 4-13 10-15l3-14-4-2 3-6 7 3-2 5 5 2z" fill="#c9843a"/><circle cx="33" cy="42" r="6" fill="#6b3d22"/><path d="M30 14l8 3" stroke="#f2c14d" stroke-width="2"/><path d="M31 20v24M34 21v23M37 22v22" stroke="#f7e7c4" stroke-width="1.1"/><rect x="28" y="46" width="12" height="3" rx="1" fill="#6b3d22"/></svg>' },
    { id: "brush", name: "Ёршик", svg: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><rect x="29" y="4" width="6" height="30" rx="3" fill="#e8f1f8"/><rect x="30.6" y="6" width="2.8" height="26" rx="1.4" fill="#ffffff"/><rect x="27" y="32" width="10" height="5" rx="2" fill="#c5d6e6"/><g stroke="#6aa8cc" stroke-width="1.7" stroke-linecap="round"><path d="M32 38v18"/><path d="M32 40l-10 4M32 40l10 4M32 40l-12 8M32 40l12 8M32 40l-10 13M32 40l10 13M32 42l-7 14M32 42l7 14M32 44l-4 13M32 44l4 13"/></g><ellipse cx="32" cy="50" rx="12" ry="10" fill="#7eb6dc" opacity="0.35"/></svg>' },
    { id: "garland-bows", name: "Гирлянда с бантами", svg: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M4 28c8 10 16 10 24 0s16-10 24 0 8 10 8 10" fill="none" stroke="#2f8f5b" stroke-width="5" stroke-linecap="round"/><path d="M10 22c-6-8 2-12 6-6 2-6 10-4 6 4-6 2-10 2-12 2z" fill="#f0c14a"/><path d="M42 34c-6-8 2-12 6-6 2-6 10-4 6 4-6 2-10 2-12 2z" fill="#e24b4b"/><circle cx="20" cy="34" r="3.2" fill="#ffe08a"/><circle cx="32" cy="28" r="3.2" fill="#ffb1a2"/><circle cx="48" cy="36" r="3.2" fill="#fff6d0"/></svg>' },
    { id: "cat", name: "Котик", svg: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M14 28L18 10l12 12h4L46 10l4 18c4 4 6 9 6 14 0 12-10 18-24 18S8 54 8 42c0-5 2-10 6-14z" fill="#f3c27a"/><path d="M18 16l6 8h-8zM46 16l-6 8h8z" fill="#f0a8a0"/><ellipse cx="24" cy="36" rx="3.2" ry="4" fill="#2c3a48"/><ellipse cx="40" cy="36" rx="3.2" ry="4" fill="#2c3a48"/><circle cx="25" cy="35" r="1.1" fill="#fff"/><circle cx="41" cy="35" r="1.1" fill="#fff"/><ellipse cx="32" cy="42" rx="3" ry="2.2" fill="#e08a8a"/><path d="M32 44c-3 3-7 3-9 1M32 44c3 3 7 3 9 1" stroke="#c47a62" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M12 40h8M12 44h8M44 40h8M44 44h8" stroke="#c9a27a" stroke-width="1.3" stroke-linecap="round"/><circle cx="20" cy="42" r="2.4" fill="#f0a8a0" opacity="0.8"/><circle cx="44" cy="42" r="2.4" fill="#f0a8a0" opacity="0.8"/></svg>' },
    { id: "coin", name: "Монетка", src: "ornaments/coin.png" }
  ];

  var inventoryIds = ["bow", "gift", "ball-red", "ball-gold", "ball-blue", "ball-green", "ball-silver", "ball-pink", "flake", "star", "thorn", "vine", "wreath", "snowflakes", "lights", "icicles", "axe", "mandarin", "chocolates", "motherboard", "noose", "gamepad", "dildo", "spellbook", "boxers", "gpu", "potato", "bra", "garland", "keyboard", "shawarma", "panties", "herring", "fire", "brush", "garland-bows", "cat", "heart", "coin"];
  var byId = {};
  var slots = [];
  var i;

  catalog.forEach(function (item) { byId[item.id] = item; });
  inventoryIds.forEach(function (id) { slots.push(byId[id]); });
  i = slots.length;
  while (slots.length < 50) {
    i += 1;
    slots.push({ id: "slot-" + i, empty: true });
  }

  window.TREE_CATALOG = catalog;
  window.TREE_DECORATIONS = slots;
})();
