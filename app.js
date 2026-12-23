(function () {
  var STORAGE = "christmas-tree-items-v1";
  var CUSTOM_STORAGE = "christmas-tree-custom-v1";
  var MAX_CUSTOM = 300;
  var MAX_PLACED = 3000;
  var BASE = 76;
  var catalog = {};
  var customIds = [];
  var deletedCustom = {};
  var state = { items: new Map(), selectedId: null };
  var zCounter = 1;
  var drag = null;
  var snapTimer = 0;
  var toastTimer = 0;
  var musicOn = false;
  var sharedReady = false;
  var pendingSnapshot = false;
  var sharedWaitTimer = 0;
  var invReady = false;
  var pendingInv = false;
  var invWaitTimer = 0;
  var invIndexSeen = false;

  var tree = document.getElementById("tree");
  var layer = document.getElementById("ornaments");
  var slots = document.getElementById("slots");
  var invAdd = document.getElementById("inv-add");
  var invFile = document.getElementById("inv-file");
  var ghost = document.getElementById("ghost");
  var toastEl = document.getElementById("toast");
  var statusEl = document.getElementById("status");
  var musicBtn = document.getElementById("music");
  var snow = document.getElementById("snow");
  var snowCtx = snow.getContext("2d");
  var flakes = [];
  var music = window.createTreeMusic();

  (window.TREE_CATALOG || window.TREE_DECORATIONS).forEach(function (decor) {
    if (!decor.empty) catalog[decor.id] = decor;
  });

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function markup(decor) {
    if (!decor) return "";
    if (decor.src) return '<img alt="" src="' + decor.src + '" draggable="false">';
    return decor.svg || "";
  }

  function toast(text) {
    toastEl.textContent = text;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 1600);
  }

  function inTree(x, y) {
    return pointInTri(x, y, 50, 4, 4, 84, 96, 84);
  }

  function pointInTri(px, py, ax, ay, bx, by, cx, cy) {
    var v0x = cx - ax;
    var v0y = cy - ay;
    var v1x = bx - ax;
    var v1y = by - ay;
    var v2x = px - ax;
    var v2y = py - ay;
    var dot00 = v0x * v0x + v0y * v0y;
    var dot01 = v0x * v1x + v0y * v1y;
    var dot02 = v0x * v2x + v0y * v2y;
    var dot11 = v1x * v1x + v1y * v1y;
    var dot12 = v1x * v2x + v1y * v2y;
    var inv = 1 / (dot00 * dot11 - dot01 * dot01);
    var u = (dot11 * dot02 - dot01 * dot12) * inv;
    var v = (dot00 * dot12 - dot01 * dot02) * inv;
    return u >= -0.02 && v >= -0.02 && u + v <= 1.04;
  }

  function toPercent(clientX, clientY) {
    var rect = tree.getBoundingClientRect();
    return {
      x: (clientX - rect.left) / rect.width * 100,
      y: (clientY - rect.top) / rect.height * 100
    };
  }

  function overInventory(clientX, clientY) {
    var panel = document.querySelector(".inventory");
    var rect;
    if (!panel) return false;
    rect = panel.getBoundingClientRect();
    return clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom;
  }

  function onMap(clientX, clientY) {
    if (clientX < 0 || clientY < 0 || clientX > window.innerWidth || clientY > window.innerHeight) return false;
    return !overInventory(clientX, clientY);
  }

  function elById(id) {
    var list = layer.children;
    var i;
    for (i = 0; i < list.length; i++) {
      if (list[i].dataset.id === id) return list[i];
    }
    return null;
  }

  function select(id) {
    state.selectedId = id;
    var list = layer.children;
    var i;
    for (i = 0; i < list.length; i++) {
      list[i].classList.toggle("selected", list[i].dataset.id === id);
    }
  }

  function place(el, item) {
    el.style.left = item.x + "%";
    el.style.top = item.y + "%";
    el.style.zIndex = String(item.z || 1);
    var halfW = (BASE / 2) * item.sx;
    var halfH = (BASE / 2) * item.sy;
    el.style.setProperty("--hw", halfW + "px");
    el.style.setProperty("--hh", halfH + "px");
    var rot = item.rot || 0;
    var flipX = item.flipX || 1;
    var flipY = item.flipY || 1;
    el.querySelector(".sprite").style.transform =
      "translate(-50%, -50%) rotate(" + rot + "deg) scale(" + (item.sx * flipX) + ", " + (item.sy * flipY) + ")";
  }

  function buildOrnament(item) {
    var el = document.createElement("div");
    el.className = "ornament";
    el.dataset.id = item.id;
    el.innerHTML =
      '<div class="sprite"></div><div class="frame"></div>' +
      '<div class="tools">' +
      '<button type="button" data-act="smaller" aria-label="Уменьшить">−</button>' +
      '<button type="button" data-act="larger" aria-label="Увеличить">+</button>' +
      '<button type="button" data-act="rotL" aria-label="Повернуть влево">↺</button>' +
      '<button type="button" data-act="rotR" aria-label="Повернуть вправо">↻</button>' +
      '<button type="button" data-act="flipX" aria-label="Отзеркалить по горизонтали">⇔</button>' +
      '<button type="button" data-act="flipY" aria-label="Отзеркалить по вертикали">⇕</button>' +
      '<button type="button" class="danger" data-act="delete" aria-label="Удалить с ёлки">✕</button>' +
      "</div>" +
      '<div class="handle e" data-mode="x"></div>' +
      '<div class="handle s" data-mode="y"></div>' +
      '<div class="handle se" data-mode="both"></div>' +
      '<div class="handle rot rot-l" data-mode="rotL" aria-label="Повернуть влево"></div>' +
      '<div class="handle rot rot-r" data-mode="rotR" aria-label="Повернуть вправо"></div>';
    el.querySelector(".sprite").innerHTML = markup(catalog[item.decorId]);
    el.addEventListener("pointerdown", onOrnamentPointerDown);
    var buttons = el.querySelectorAll(".tools button");
    var b;
    for (b = 0; b < buttons.length; b++) {
      buttons[b].addEventListener("pointerdown", onToolPointerDown);
    }
    var handles = el.querySelectorAll(".handle");
    for (b = 0; b < handles.length; b++) {
      handles[b].addEventListener("pointerdown", onHandlePointerDown);
    }
    return el;
  }

  function applyItem(item) {
    if (!item || !item.id) return false;
    var current = state.items.get(item.id);
    if (current && current.updatedAt >= item.updatedAt) return false;
    state.items.set(item.id, item);
    if (item.z && item.z > zCounter) zCounter = item.z;
    if (item.deleted) {
      if (state.selectedId === item.id) select(null);
      var gone = elById(item.id);
      if (gone) gone.remove();
      return true;
    }
    var el = elById(item.id);
    if (!el) {
      el = buildOrnament(item);
      layer.appendChild(el);
    } else if (catalog[item.decorId]) {
      el.querySelector(".sprite").innerHTML = markup(catalog[item.decorId]);
    }
    place(el, item);
    el.classList.toggle("selected", state.selectedId === item.id);
    return true;
  }

  function snapshotItems() {
    var items = [];
    state.items.forEach(function (item) { items.push(item); });
    return items;
  }

  function save() {
    localStorage.setItem(STORAGE, JSON.stringify(snapshotItems()));
  }

  function scheduleSnapshot() {
    if (!sharedReady) {
      pendingSnapshot = true;
      return;
    }
    clearTimeout(snapTimer);
    snapTimer = setTimeout(function () {
      sync.publishSnapshot(snapshotItems());
    }, 350);
  }

  function markSharedReady() {
    if (sharedReady) return;
    sharedReady = true;
    clearTimeout(sharedWaitTimer);
    if (pendingSnapshot) {
      pendingSnapshot = false;
      scheduleSnapshot();
    }
  }

  function touch(item) {
    item.updatedAt = Date.now();
    item.by = sync.clientId;
  }

  function publish(item) {
    touch(item);
    sync.publishItem(item);
    scheduleSnapshot();
    save();
  }

  function commitNew(decorId, x, y) {
    var live = 0;
    state.items.forEach(function (item) { if (!item.deleted) live += 1; });
    if (live >= MAX_PLACED) {
      toast("На ёлке больше нет места");
      return;
    }
    var item = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random(),
      decorId: decorId,
      x: x,
      y: y,
      sx: 1,
      sy: 1,
      rot: 0,
      flipX: 1,
      flipY: 1,
      z: zCounter + 1,
      updatedAt: Date.now(),
      deleted: false,
      by: sync.clientId
    };
    zCounter += 1;
    applyItem(item);
    select(item.id);
    sync.publishItem(item);
    scheduleSnapshot();
    save();
  }

  function removePlaced(id) {
    var item = state.items.get(id);
    if (!item || item.deleted) return;
    item.deleted = true;
    publish(item);
    if (state.selectedId === id) select(null);
    var el = elById(id);
    if (el) el.remove();
  }

  function nudge(id, act) {
    var item = state.items.get(id);
    var el;
    if (!item || item.deleted) return;
    if (act === "smaller") { item.sx *= 0.88; item.sy *= 0.88; }
    if (act === "larger") { item.sx *= 1.12; item.sy *= 1.12; }
    if (act === "rotL") item.rot = (item.rot || 0) - 15;
    if (act === "rotR") item.rot = (item.rot || 0) + 15;
    if (act === "flipX") item.flipX = (item.flipX || 1) * -1;
    if (act === "flipY") item.flipY = (item.flipY || 1) * -1;
    item.sx = clamp(item.sx, 0.35, 3.5);
    item.sy = clamp(item.sy, 0.35, 3.5);
    el = elById(id);
    if (el) place(el, item);
    publish(item);
  }

  function onToolPointerDown(event) {
    event.stopPropagation();
    event.preventDefault();
    var button = event.currentTarget;
    var id = button.closest(".ornament").dataset.id;
    if (button.dataset.act === "delete") removePlaced(id);
    else nudge(id, button.dataset.act);
  }

  function onHandlePointerDown(event) {
    var handle = event.currentTarget;
    var el = handle.closest(".ornament");
    var item = state.items.get(el.dataset.id);
    var rect;
    event.stopPropagation();
    event.preventDefault();
    if (!item) return;
    rect = tree.getBoundingClientRect();
    try { el.setPointerCapture(event.pointerId); } catch (error) { /* capture is optional */ }
    drag = {
      kind: handle.dataset.mode === "rotL" || handle.dataset.mode === "rotR" ? "rotate" : "resize",
      mode: handle.dataset.mode,
      id: item.id,
      el: el,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      sx: item.sx,
      sy: item.sy,
      rot: item.rot || 0,
      cx: rect.left + item.x / 100 * rect.width,
      cy: rect.top + item.y / 100 * rect.height
    };
    drag.startAngle = Math.atan2(event.clientY - drag.cy, event.clientX - drag.cx) * 180 / Math.PI;
  }

  function onOrnamentPointerDown(event) {
    var el = event.currentTarget;
    var item;
    if (event.target.closest(".tools") || event.target.closest(".handle")) return;
    item = state.items.get(el.dataset.id);
    if (!item || item.deleted) return;
    event.preventDefault();
    zCounter += 1;
    item.z = zCounter;
    select(item.id);
    place(el, item);
    try { el.setPointerCapture(event.pointerId); } catch (error) { /* capture is optional */ }
    drag = {
      kind: "move",
      id: item.id,
      el: el,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: item.x,
      originY: item.y,
      moved: false
    };
  }

  function onSlotPointerDown(event) {
    var slot = event.currentTarget;
    if (!slot.dataset.decorId) return;
    event.preventDefault();
    try { slot.setPointerCapture(event.pointerId); } catch (error) { /* capture is optional */ }
    drag = {
      kind: "new",
      decorId: slot.dataset.decorId,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      moved: false
    };
  }

  function showGhost(decorId, x, y) {
    if (ghost.dataset.decorId !== decorId) {
      ghost.dataset.decorId = decorId;
      ghost.innerHTML = markup(catalog[decorId]);
    }
    ghost.hidden = false;
    ghost.style.left = x + "px";
    ghost.style.top = y + "px";
  }

  function hideGhost() {
    ghost.hidden = true;
  }

  function applyResize(event) {
    var item = state.items.get(drag.id);
    var factor;
    var dist0;
    var dist1;
    if (!item) return;
    if (drag.mode === "both") {
      dist0 = Math.hypot(drag.startX - drag.cx, drag.startY - drag.cy) || 1;
      dist1 = Math.hypot(event.clientX - drag.cx, event.clientY - drag.cy);
      factor = dist1 / dist0;
      item.sx = clamp(drag.sx * factor, 0.35, 3.5);
      item.sy = clamp(drag.sy * factor, 0.35, 3.5);
    } else if (drag.mode === "x") {
      item.sx = clamp(drag.sx + (event.clientX - drag.startX) / BASE, 0.35, 3.5);
    } else {
      item.sy = clamp(drag.sy + (event.clientY - drag.startY) / BASE, 0.35, 3.5);
    }
    place(drag.el, item);
  }

  function onPointerMove(event) {
    var dx;
    var dy;
    var point;
    var item;
    if (!drag || event.pointerId !== drag.pointerId) return;
    dx = event.clientX - drag.startX;
    dy = event.clientY - drag.startY;
    if (!drag.moved && dx * dx + dy * dy < 16) {
      if (drag.kind !== "resize" && drag.kind !== "rotate") return;
    }
    drag.moved = true;
    if (drag.kind === "new") {
      showGhost(drag.decorId, event.clientX, event.clientY);
      tree.classList.toggle("drop-ready", onMap(event.clientX, event.clientY));
      return;
    }
    if (drag.kind === "move") {
      item = state.items.get(drag.id);
      point = toPercent(event.clientX, event.clientY);
      item.x = point.x;
      item.y = point.y;
      place(drag.el, item);
      return;
    }
    if (drag.kind === "resize") applyResize(event);
    if (drag.kind === "rotate") {
      item = state.items.get(drag.id);
      if (!item) return;
      item.rot = drag.rot + (Math.atan2(event.clientY - drag.cy, event.clientX - drag.cx) * 180 / Math.PI - drag.startAngle);
      place(drag.el, item);
    }
  }

  function onPointerUp(event) {
    var current;
    var point;
    var item;
    if (!drag || event.pointerId !== drag.pointerId) return;
    current = drag;
    drag = null;
    hideGhost();
    tree.classList.remove("drop-ready");
    if (current.kind === "new") {
      if (!current.moved) return;
      point = toPercent(event.clientX, event.clientY);
      if (!onMap(event.clientX, event.clientY)) {
        toast("Сюда нельзя");
        return;
      }
      commitNew(current.decorId, point.x, point.y);
      return;
    }
    if (!current.moved && current.kind === "move") return;
    if (!current.moved && current.kind === "resize") return;
    if (!current.moved && current.kind === "rotate") {
      item = state.items.get(current.id);
      if (!item) return;
      item.rot = (item.rot || 0) + (current.mode === "rotL" ? -15 : 15);
      place(current.el, item);
      publish(item);
      return;
    }
    item = state.items.get(current.id);
    if (!item) return;
    if (current.kind === "move" && !onMap(event.clientX, event.clientY)) {
      item.x = current.originX;
      item.y = current.originY;
      place(current.el, item);
      toast("Сюда нельзя");
      return;
    }
    publish(item);
  }

  function inventoryList() {
    var list = window.TREE_DECORATIONS.slice();
    customIds.forEach(function (id) {
      if (catalog[id]) list.push(catalog[id]);
    });
    return list;
  }

  function renderSlots() {
    slots.innerHTML = "";
    inventoryList().forEach(function (decor) {
      var slot = document.createElement("button");
      var remove;
      slot.type = "button";
      slot.className = "slot filled";
      slot.dataset.decorId = decor.id;
      slot.innerHTML = markup(decor) + '<span class="sr">' + decor.name + "</span>";
      slot.title = decor.name;
      slot.addEventListener("pointerdown", onSlotPointerDown);
      if (customIds.indexOf(decor.id) >= 0) {
        slot.classList.add("custom");
        remove = document.createElement("span");
        remove.className = "slot-del";
        remove.setAttribute("role", "button");
        remove.setAttribute("aria-label", "Удалить из инвентаря");
        remove.textContent = "✕";
        remove.addEventListener("pointerdown", onCustomDelete);
        slot.appendChild(remove);
      }
      slots.appendChild(slot);
    });
  }

  function customSnapshot() {
    return customIds.slice();
  }

  function deletedSnapshot() {
    var list = [];
    Object.keys(deletedCustom).forEach(function (id) {
      if (customIds.indexOf(id) >= 0) return;
      list.push({ id: id, updatedAt: deletedCustom[id] });
    });
    return list;
  }

  function saveCustom() {
    var list = [];
    customIds.forEach(function (id) {
      if (catalog[id] && catalog[id].src) list.push(catalog[id]);
    });
    try {
      localStorage.setItem(CUSTOM_STORAGE, JSON.stringify({
        items: list,
        deleted: deletedSnapshot()
      }));
    } catch (error) {
      toast("Не хватило места для сохранения инвентаря");
    }
  }

  function scheduleInvPublish() {
    if (!invReady) {
      pendingInv = true;
      return;
    }
    customIds.forEach(function (id) {
      if (catalog[id] && catalog[id].src && catalog[id].src.indexOf("data:") === 0) {
        sync.watchCustom(id);
        sync.publishCustom(catalog[id]);
      }
    });
    sync.publishInvIndex(customSnapshot(), deletedSnapshot());
  }

  function markInvReady() {
    if (invReady) return;
    invReady = true;
    clearTimeout(invWaitTimer);
    if (pendingInv) {
      pendingInv = false;
      scheduleInvPublish();
    }
  }

  function refreshDecor(decorId) {
    state.items.forEach(function (item) {
      var el;
      if (item.deleted || item.decorId !== decorId) return;
      el = elById(item.id);
      if (!el) return;
      el.querySelector(".sprite").innerHTML = markup(catalog[decorId]);
      place(el, item);
    });
  }

  function isCustomDeleted(id, updatedAt) {
    var stamp = deletedCustom[id];
    if (!stamp) return false;
    return !updatedAt || stamp >= updatedAt;
  }

  function forgetCustom(id, updatedAt, publishNow) {
    var stamp = updatedAt || 0;
    var index = customIds.indexOf(id);
    var placed = [];
    var current = catalog[id];
    if (!id) return;
    if (!stamp) {
      if (publishNow) stamp = Date.now();
      else if (current && current.src) return;
      else stamp = deletedCustom[id] || 0;
      if (!stamp) return;
    }
    if (current && current.updatedAt && current.updatedAt > stamp) return;
    if (deletedCustom[id] && deletedCustom[id] > stamp) return;
    deletedCustom[id] = stamp;
    if (index >= 0) customIds.splice(index, 1);
    state.items.forEach(function (item) {
      if (!item.deleted && item.decorId === id) placed.push(item.id);
    });
    placed.forEach(removePlaced);
    saveCustom();
    renderSlots();
    if (publishNow) {
      sync.publishCustom({ id: id, deleted: true, updatedAt: stamp });
      scheduleInvPublish();
    }
  }

  function onCustomDelete(event) {
    var slot = event.currentTarget.closest(".slot");
    event.preventDefault();
    event.stopPropagation();
    if (!slot || !slot.dataset.decorId) return;
    forgetCustom(slot.dataset.decorId, Date.now(), true);
    toast("Удалено из инвентаря");
  }

  function isLeftoverCustom(decor) {
    var name = decor && decor.name ? String(decor.name) : "";
    if (customIds.indexOf(decor.id) >= 0) return false;
    if (/^(test-|delete-me-test|delete-placed-test|pngtree-|png-transparent-tree)/.test(name)) return true;
    return name === "ccab18621504dde667690677a92944d5" || name === "p8v99yy1fmevmpkjux0x8rrouhzqeh03" || name === "image_1";
  }

  function rememberCustom(decor, publishNow) {
    var grew = false;
    if (!decor || !decor.id) return false;
    if (decor.deleted) {
      forgetCustom(decor.id, decor.updatedAt || 0, false);
      return true;
    }
    if (!decor.src) return false;
    if (isLeftoverCustom(decor)) return false;
    if (isCustomDeleted(decor.id, decor.updatedAt)) return false;
    if (deletedCustom[decor.id] && decor.updatedAt && decor.updatedAt > deletedCustom[decor.id]) {
      delete deletedCustom[decor.id];
    }
    if (catalog[decor.id] && catalog[decor.id].src === decor.src) {
      if (customIds.indexOf(decor.id) < 0) {
        customIds.push(decor.id);
        saveCustom();
        renderSlots();
        scheduleInvPublish();
      }
      return false;
    }
    catalog[decor.id] = {
      id: decor.id,
      name: decor.name || "Украшение",
      src: decor.src,
      updatedAt: decor.updatedAt || Date.now()
    };
    if (customIds.indexOf(decor.id) < 0) {
      customIds.push(decor.id);
      grew = true;
    }
    sync.watchCustom(decor.id);
    saveCustom();
    renderSlots();
    refreshDecor(decor.id);
    if (publishNow || grew) scheduleInvPublish();
    return true;
  }

  function loadCustom() {
    var raw;
    var list;
    try {
      raw = localStorage.getItem(CUSTOM_STORAGE);
      if (!raw) return;
      list = JSON.parse(raw);
      if (list && list.deleted) {
        list.deleted.forEach(function (entry) {
          if (entry && entry.id) deletedCustom[entry.id] = entry.updatedAt || 0;
        });
      }
      (list && list.items ? list.items : list).forEach(function (decor) { rememberCustom(decor, false); });
    } catch (error) {
      return;
    }
  }

  function decorName(fileName) {
    var name = String(fileName || "").replace(/\.[^.]+$/, "").trim();
    if (!name) return "Украшение";
    return name.slice(0, 40);
  }

  function compressImage(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error("read")); };
      reader.onload = function () {
        var image = new Image();
        image.onload = function () {
          var sizes = [96, 80, 64];
          var sizeIndex = 0;
          var canvas = document.createElement("canvas");
          var ctx = canvas.getContext("2d");
          function encode() {
            var size = sizes[sizeIndex];
            var scale = Math.min(1, size / Math.max(image.width, image.height));
            var dataUrl;
            canvas.width = Math.max(1, Math.round(image.width * scale));
            canvas.height = Math.max(1, Math.round(image.height * scale));
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
            dataUrl = canvas.toDataURL("image/webp", 0.72);
            if (!dataUrl || dataUrl.indexOf("data:image/webp") !== 0) {
              dataUrl = canvas.toDataURL("image/png");
            }
            if (dataUrl.length > 16000 && sizeIndex < sizes.length - 1) {
              sizeIndex += 1;
              encode();
              return;
            }
            resolve(dataUrl);
          }
          encode();
        };
        image.onerror = function () { reject(new Error("image")); };
        image.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function addCustomFiles(fileList) {
    var files = [];
    var i;
    for (i = 0; i < fileList.length; i++) {
      if (fileList[i] && fileList[i].type.indexOf("image/") === 0) files.push(fileList[i]);
    }
    if (!files.length) {
      toast("Нужна картинка");
      return;
    }
    function next(index) {
      if (index >= files.length) {
        toast("Добавлено в инвентарь");
        return;
      }
      if (customIds.length >= MAX_CUSTOM) {
        toast("В инвентаре больше нет места");
        return;
      }
      compressImage(files[index]).then(function (src) {
        rememberCustom({
          id: "custom-" + (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random()),
          name: decorName(files[index].name),
          src: src,
          updatedAt: Date.now()
        }, true);
        next(index + 1);
      }).catch(function () {
        toast("Не получилось добавить картинку");
        next(index + 1);
      });
    }
    next(0);
  }

  function load() {
    var raw;
    var items;
    try {
      raw = localStorage.getItem(STORAGE);
      if (!raw) return;
      items = JSON.parse(raw);
      items.forEach(applyItem);
    } catch (error) {
      return;
    }
  }

  function onSyncMessage(msg) {
    var need = false;
    var remote = new Map();
    if (!msg) return;
    if (msg.type === "item" && msg.item) {
      if (applyItem(msg.item)) save();
      return;
    }
    if (msg.type === "custom" && msg.decor) {
      rememberCustom(msg.decor, false);
      return;
    }
    if (msg.type === "inv-index" && msg.ids) {
      var extra = false;
      var remoteIds = {};
      invIndexSeen = true;
      msg.ids.forEach(function (id) {
        if (id) remoteIds[id] = true;
      });
      (msg.deleted || []).forEach(function (entry) {
        if (!entry || !entry.id || remoteIds[entry.id]) return;
        forgetCustom(entry.id, entry.updatedAt || 0, false);
      });
      msg.ids.forEach(function (id) {
        var local = catalog[id];
        sync.watchCustom(id);
        if (local && local.src && isCustomDeleted(id, local.updatedAt)) return;
        if (deletedCustom[id] && local && local.updatedAt && local.updatedAt > deletedCustom[id]) {
          delete deletedCustom[id];
        }
        if (customIds.indexOf(id) < 0) customIds.push(id);
      });
      customIds.forEach(function (id) {
        if (msg.ids.indexOf(id) < 0) extra = true;
      });
      deletedSnapshot().forEach(function (entry) {
        var remote = (msg.deleted || []).some(function (item) { return item && item.id === entry.id; });
        if (!remote || msg.ids.indexOf(entry.id) >= 0) extra = true;
      });
      saveCustom();
      renderSlots();
      markInvReady();
      if (extra) scheduleInvPublish();
      return;
    }
    if (msg.type !== "snapshot" || !msg.items) return;
    msg.items.forEach(function (item) {
      remote.set(item.id, item);
      applyItem(item);
    });
    state.items.forEach(function (item) {
      var other = remote.get(item.id);
      if (!other || item.updatedAt > other.updatedAt) need = true;
    });
    save();
    markSharedReady();
    if (need) scheduleSnapshot();
  }

  function setStatus(online) {
    if (!online) {
      sharedReady = false;
      invReady = false;
      invIndexSeen = false;
    } else {
      clearTimeout(sharedWaitTimer);
      sharedWaitTimer = setTimeout(markSharedReady, 2500);
      clearTimeout(invWaitTimer);
      invWaitTimer = setTimeout(function () {
        if (!invIndexSeen) markInvReady();
      }, 8000);
    }
    if (!statusEl) return;
    statusEl.textContent = online ? "Все на одной ёлке" : "Пока только у тебя";
    statusEl.classList.toggle("on", online);
  }

  function ensureMusic() {
    if (musicOn) return;
    musicOn = true;
    music.start();
    musicBtn.classList.add("on");
    musicBtn.setAttribute("aria-pressed", "true");
  }

  function createFadedPlayer(src, options) {
    var audio = new Audio(src);
    var frame = 0;
    var fadeIn = options && options.fadeIn ? options.fadeIn : 0.45;
    var fadeOut = options && options.fadeOut ? options.fadeOut : 0.6;
    var maxVolume = options && options.maxVolume != null ? options.maxVolume : 1;
    audio.preload = "auto";

    function stopWatch() {
      if (!frame) return;
      cancelAnimationFrame(frame);
      frame = 0;
    }

    function watch() {
      var duration = audio.duration;
      var time = audio.currentTime;
      var volume = 1;
      if (audio.paused) {
        frame = 0;
        return;
      }
      if (time < fadeIn) volume = time / fadeIn;
      if (duration && duration - time < fadeOut) volume = Math.min(volume, (duration - time) / fadeOut);
      audio.volume = Math.max(0, Math.min(maxVolume, volume * maxVolume));
      frame = requestAnimationFrame(watch);
    }

    function play() {
      stopWatch();
      audio.pause();
      audio.currentTime = 0;
      audio.volume = 0;
      var playPromise = audio.play();
      if (playPromise && playPromise.catch) playPromise.catch(function () {});
      frame = requestAnimationFrame(watch);
    }

    audio.addEventListener("ended", function () {
      stopWatch();
      audio.volume = 0;
    });

    return { play: play };
  }

  function resizeSnow() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var width = window.innerWidth;
    var height = window.innerHeight;
    var i;
    snow.width = Math.floor(width * dpr);
    snow.height = Math.floor(height * dpr);
    snow.style.width = width + "px";
    snow.style.height = height + "px";
    snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (flakes.length) return;
    for (i = 0; i < 80; i++) {
      flakes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.1 + Math.random() * 1.8,
        s: 0.35 + Math.random() * 0.8,
        a: 0.25 + Math.random() * 0.45,
        p: Math.random() * 6.28
      });
    }
  }

  function drawSnow() {
    var width = window.innerWidth;
    var height = window.innerHeight;
    var i;
    var flake;
    snowCtx.clearRect(0, 0, width, height);
    snowCtx.fillStyle = "#ffffff";
    for (i = 0; i < flakes.length; i++) {
      flake = flakes[i];
      flake.y += flake.s;
      flake.x += Math.sin(flake.y * 0.01 + flake.p) * 0.35;
      if (flake.y > height) {
        flake.y = -6;
        flake.x = Math.random() * width;
      }
      if (flake.x > width) flake.x = 0;
      if (flake.x < 0) flake.x = width;
      snowCtx.globalAlpha = flake.a;
      snowCtx.beginPath();
      snowCtx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
      snowCtx.fill();
    }
    snowCtx.globalAlpha = 1;
    requestAnimationFrame(drawSnow);
  }

  function elfSvg(color) {
    return (
      '<svg viewBox="0 0 80 120" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M22 50 L4 34 L24 44 Z" fill="#f0c2a8"/>' +
      '<path d="M58 50 L76 34 L56 44 Z" fill="#f0c2a8"/>' +
      '<path d="M40 6 L60 42 H20 Z" fill="' + color + '"/>' +
      '<path d="M18 40 h44 v8 h-44 z" fill="#fff"/>' +
      '<circle cx="40" cy="8" r="5" fill="#fff"/>' +
      '<circle cx="40" cy="8" r="2.2" fill="#f2c14d"/>' +
      '<ellipse cx="40" cy="54" rx="15" ry="14" fill="#ffd7c2"/>' +
      '<ellipse cx="34" cy="53" rx="2.1" ry="2.6" fill="#2c3a48"/>' +
      '<ellipse cx="46" cy="53" rx="2.1" ry="2.6" fill="#2c3a48"/>' +
      '<circle cx="34.7" cy="52.2" r="0.7" fill="#fff"/>' +
      '<circle cx="46.7" cy="52.2" r="0.7" fill="#fff"/>' +
      '<circle cx="30" cy="57" r="2.4" fill="#ffb0b0"/>' +
      '<circle cx="50" cy="57" r="2.4" fill="#ffb0b0"/>' +
      '<path d="M35 60 Q40 64 45 60" stroke="#d07a74" stroke-width="1.4" fill="none" stroke-linecap="round"/>' +
      '<path d="M24 68 h32 l5 24 H19 Z" fill="' + color + '"/>' +
      '<rect x="24" y="82" width="32" height="5" rx="1" fill="#f2c14d"/>' +
      '<circle cx="40" cy="84.5" r="2.2" fill="#c9a15b"/>' +
      '<path d="M24 72 L6 80" stroke="' + color + '" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M56 72 L74 80" stroke="' + color + '" stroke-width="7" stroke-linecap="round"/>' +
      '<circle cx="5" cy="81" r="4" fill="#ffd7c2"/>' +
      '<circle cx="75" cy="81" r="4" fill="#ffd7c2"/>' +
      '<rect x="29" y="92" width="8" height="14" fill="#f7f4ef"/>' +
      '<rect x="43" y="92" width="8" height="14" fill="#f7f4ef"/>' +
      '<path d="M29 96 h8 M29 101 h8 M43 96 h8 M43 101 h8" stroke="' + color + '" stroke-width="2"/>' +
      '<path d="M24 106 q10 10 18 1" fill="#3d2a22"/>' +
      '<path d="M40 106 q10 10 18 1" fill="#3d2a22"/>' +
      '<circle cx="22" cy="108" r="2.2" fill="#f2c14d"/>' +
      '<circle cx="60" cy="108" r="2.2" fill="#f2c14d"/>' +
      "</svg>"
    );
  }

  var elfNodes = [];

  function buildElves() {
    var ring = document.getElementById("elfRing");
    var colors = ["#c4453c", "#e07a3d", "#c4453c", "#3d6ea8", "#c9a227", "#d46a9a", "#b5523a", "#6b5aa8"];
    var i;
    for (i = 0; i < colors.length; i++) {
      var elf = document.createElement("div");
      elf.className = "elf";
      elf.innerHTML = elfSvg(colors[i]);
      ring.appendChild(elf);
      elfNodes.push(elf);
    }
  }

  function placeElves(now) {
    var width = tree.clientWidth;
    var height = tree.clientHeight;
    var cx = width * 0.5;
    var cy = height * 0.90;
    var rx = width * 0.48;
    var ry = height * 0.042;
    var i;
    for (i = 0; i < elfNodes.length; i++) {
      var angle = now / 18000 * Math.PI * 2 + i * (Math.PI * 2 / elfNodes.length);
      var behind = Math.sin(angle) < 0;
      var elf = elfNodes[i];
      elf.style.left = (cx + Math.cos(angle) * rx) + "px";
      elf.style.top = (cy + Math.sin(angle) * ry) + "px";
      elf.style.zIndex = behind ? "1" : "4";
      elf.style.transform = "translate(-50%, -92%) scale(" + (behind ? 0.9 : 1) + ")";
    }
  }

  function animateElves(now) {
    placeElves(now);
    requestAnimationFrame(animateElves);
  }

  var sync = window.createTreeSync(onSyncMessage, setStatus);

  loadCustom();
  renderSlots();
  buildElves();
  load();
  sync.connect();
  sharedWaitTimer = setTimeout(markSharedReady, 6000);
  invWaitTimer = setTimeout(function () {
    if (!invIndexSeen) markInvReady();
  }, 8000);
  if (invAdd && invFile) {
    invAdd.addEventListener("click", function () { invFile.click(); });
    invFile.addEventListener("change", function () {
      addCustomFiles(invFile.files);
      invFile.value = "";
    });
  }
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) placeElves(0);
  else requestAnimationFrame(animateElves);

  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerUp);
  document.addEventListener("pointerdown", function (event) {
    if (event.target.closest(".ornament, .inventory, .music, .side-elf, .slide-elf, .reindeer, .grinch-rider, .carousel-boy-red")) return;
    select(null);
  });
  document.addEventListener("keydown", function (event) {
    if (!state.selectedId) return;
    if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      removePlaced(state.selectedId);
    } else if (event.key === "Escape") {
      select(null);
    }
  });
  musicBtn.addEventListener("pointerdown", function (event) {
    event.stopPropagation();
    if (musicOn) {
      musicOn = false;
      music.stop();
      musicBtn.classList.remove("on");
      musicBtn.setAttribute("aria-pressed", "false");
      return;
    }
    ensureMusic();
  });

  var beatboxSound = createFadedPlayer("sounds/yo.mp3");
  var grinchSound = createFadedPlayer("sounds/grinch.mp3");
  var reindeerOneSound = createFadedPlayer("sounds/reindeer1.ogg", { maxVolume: 0.38 });
  var reindeerTwoSound = createFadedPlayer("sounds/reindeer2.ogg", { maxVolume: 0.38 });
  var carouselBoySound = createFadedPlayer("sounds/carousel-boy.mp3", { maxVolume: 0.62, fadeIn: 0.7, fadeOut: 0.9 });
  var slideElfSound = createFadedPlayer("sounds/slide-elf.mp3", { maxVolume: 0.7, fadeIn: 0.15, fadeOut: 0.4 });
  var beatboxElf = document.querySelector(".side-elf.beatbox");
  var grinchRider = document.querySelector(".grinch-rider");
  var reindeerOne = document.querySelector(".reindeer-one");
  var reindeerTwo = document.querySelector(".reindeer-two");
  var carouselBoyRed = document.querySelector(".carousel-boy-red");
  var slideElf = document.querySelector(".slide-elf");

  function playBeatboxSound(event) {
    event.stopPropagation();
    beatboxSound.play();
  }

  function playGrinchSound(event) {
    event.stopPropagation();
    grinchSound.play();
  }

  if (beatboxElf) {
    beatboxElf.addEventListener("pointerdown", playBeatboxSound);
    beatboxElf.addEventListener("keydown", function (event) {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      beatboxSound.play();
    });
  }
  if (grinchRider) grinchRider.addEventListener("pointerdown", playGrinchSound);

  function bindSoundTarget(node, player) {
    if (!node) return;
    node.addEventListener("pointerdown", function (event) {
      event.stopPropagation();
      player.play();
      if (node.blur) node.blur();
    });
    node.addEventListener("keydown", function (event) {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      player.play();
    });
  }

  bindSoundTarget(reindeerOne, reindeerOneSound);
  bindSoundTarget(reindeerTwo, reindeerTwoSound);
  bindSoundTarget(carouselBoyRed, carouselBoySound);
  bindSoundTarget(slideElf, slideElfSound);

  resizeSnow();
  window.addEventListener("resize", resizeSnow);
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) drawSnow();
})();
