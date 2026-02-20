/**
 * cart.js — Módulo do carrinho de compras
 * Persiste no localStorage (chave "lilac_cart_v1")
 * Cada item é identificado por productId + size (chave composta "id::size")
 * Expõe window.Cart para uso em outros módulos
 */
(function (window) {
  "use strict";

  var STORAGE_KEY = "lilac_cart_v1";

  function safeJSONParse(str) {
    try {
      return JSON.parse(str);
    } catch (e) {
      return null;
    }
  }

  function normalizeSize(size, product) {
    var s = (size || (product && product.defaultSize) || "U") + "";
    return s.trim().toUpperCase();
  }

  function makeKey(productId, size) {
    return (productId || "") + "::" + (size || "");
  }

  // Lê o carrinho do localStorage e valida cada item contra o catálogo de produtos
  function readCart() {
    var raw = window.localStorage.getItem(STORAGE_KEY);
    var parsed = safeJSONParse(raw || "");
    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.items)) {
      return { items: [] };
    }

    var items = parsed.items
      .map(function (it) {
        if (!it || typeof it !== "object") return null;
        var productId = (it.productId || "").toString();
        if (!productId) return null;
        var product = window.Products && window.Products.getById ? window.Products.getById(productId) : null;
        if (!product) return null;
        var size = normalizeSize(it.size, product);
        var qty = parseInt(it.qty, 10);
        if (isNaN(qty) || qty < 1) qty = 1;
        if (qty > 99) qty = 99;
        var key = makeKey(productId, size);
        return { key: key, productId: productId, size: size, qty: qty };
      })
      .filter(Boolean);

    return { items: items };
  }

  function writeCart(cart) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  }

  function getCount(cart) {
    return cart.items.reduce(function (sum, it) {
      return sum + (it.qty || 0);
    }, 0);
  }

  function getSubtotal(cart) {
    return cart.items.reduce(function (sum, it) {
      var p = window.Products.getById(it.productId);
      var unit = Number(p && p.priceNow) || 0;
      return sum + unit * (it.qty || 0);
    }, 0);
  }

  function findIndexByKey(cart, key) {
    for (var i = 0; i < cart.items.length; i++) {
      if (cart.items[i].key === key) return i;
    }
    return -1;
  }

  // Adiciona item ou incrementa a quantidade se já existir no carrinho
  function upsertItem(cart, productId, size, qtyDelta) {
    var product = window.Products.getById(productId);
    if (!product) return cart;

    var s = normalizeSize(size, product);
    var key = makeKey(productId, s);

    var idx = findIndexByKey(cart, key);
    if (idx === -1) {
      cart.items.push({
        key: key,
        productId: productId,
        size: s,
        qty: Utils.clamp(qtyDelta, 1, 99),
      });
      return cart;
    }

    cart.items[idx].qty = Utils.clamp((cart.items[idx].qty || 0) + qtyDelta, 1, 99);
    return cart;
  }

  function setQty(cart, key, qty) {
    var idx = findIndexByKey(cart, key);
    if (idx === -1) return cart;

    var q = parseInt(qty, 10);
    if (isNaN(q)) q = 1;
    if (q < 1) {
      cart.items.splice(idx, 1);
      return cart;
    }

    cart.items[idx].qty = Utils.clamp(q, 1, 99);
    return cart;
  }

  function remove(cart, key) {
    var idx = findIndexByKey(cart, key);
    if (idx !== -1) cart.items.splice(idx, 1);
    return cart;
  }

  function updateBadge() {
    var $badge = $("#cart-count");
    if (!$badge.length) return;

    var cart = readCart();
    var count = getCount(cart);
    $badge.text(count);
    if (count > 0) {
      $badge.show();
    } else {
      $badge.hide();
    }
  }

  // Renderiza os itens no drawer lateral (mini-carrinho)
  function renderDrawer() {
    var $wrap = $("#drawer-items");
    if (!$wrap.length) return;

    var cart = readCart();
    var subtotal = getSubtotal(cart);

    $("#drawer-subtotal").text(Utils.formatBRL(subtotal));

    if (!cart.items.length) {
      $wrap.html('<div class="empty-state">Sua sacola está vazia.</div>');
      return;
    }

    var html = cart.items
      .map(function (it) {
        var p = window.Products.getById(it.productId);
        var unit = Number(p && p.priceNow) || 0;
        return (
          '<article class="cart-item" data-cart-item="' +
          it.key +
          '">' +
          '<div class="cart-item__thumb"><img src="' +
          p.image +
          '" alt="" /></div>' +
          '<div class="cart-item__info">' +
          '<p class="cart-item__name">' +
          p.name +
          "</p>" +
          '<p class="cart-item__price"><strong>' +
          Utils.formatBRL(unit) +
          "</strong></p>" +
          '<p class="cart-item__size">Tamanho: ' +
          it.size +
          "</p>" +
          "</div>" +
          '<button class="cart-item__remove" type="button" data-cart-remove="' +
          it.key +
          '" aria-label="Remover"><img src="assets/img/icons/ui-trash.svg" alt="" width="17" height="19"></button>' +
          "</article>"
        );
      })
      .join("");

    $wrap.html(html);
  }

  // Renderiza os itens na página completa do carrinho (/carrinho.html)
  function renderCartPage() {
    var $wrap = $("#cart-items");
    if (!$wrap.length) return;

    var cart = readCart();
    var subtotal = getSubtotal(cart);

    $("#cart-subtotal").text(Utils.formatBRL(subtotal));
    $("#cart-total").text(Utils.formatBRL(subtotal));

    var $installments = $("#cart-installments");
    if ($installments.length && subtotal > 0) {
      var installmentValue = subtotal / 12;
      $installments.text("12x de " + Utils.formatBRL(installmentValue) + " sem juros");
    } else if ($installments.length) {
      $installments.text("");
    }

    if (!cart.items.length) {
      $wrap.html('<div class="empty-state">Seu carrinho está vazio.</div>');
      return;
    }

    var html = cart.items
      .map(function (it) {
        var p = window.Products.getById(it.productId);
        var unit = Number(p && p.priceNow) || 0;
        var total = unit * (it.qty || 1);
        return (
          '<div class="cart-row" data-cart-item="' +
          it.key +
          '">' +
          '<div class="cart-row__thumb"><img src="' +
          p.image +
          '" alt="" /></div>' +
          '<div class="cart-row__info">' +
          '<div class="cart-row__details">' +
          '<p class="cart-row__name">' +
          p.name +
          "</p>" +
          '<span class="cart-row__size">Tamanho: ' +
          it.size +
          "</span>" +
          "</div>" +
          '<div class="cart-row__price-col">' +
          '<span class="cart-row__price-label">Preço Unitário:</span>' +
          '<span class="cart-row__price">' +
          Utils.formatBRL(unit) +
          "</span>" +
          "</div>" +
          '<div class="cart-row__qty-col">' +
          '<img class="cart-row__qty-svg" src="assets/img/icons/ui-qty-border.svg" alt="Quantidade: ' +
          it.qty +
          '" />' +
          '<button class="cart-row__remove" type="button" data-cart-remove="' +
          it.key +
          '">Remover</button>' +
          "</div>" +
          '<div class="cart-row__total">' +
          '<span class="cart-row__total-label">Total</span>' +
          '<span class="cart-row__total-value">' +
          Utils.formatBRL(total) +
          "</span>" +
          "</div>" +
          "</div>" +
          "</div>"
        );
      })
      .join("");

    $wrap.html(html);
  }

  function refreshUI() {
    updateBadge();
    renderDrawer();
    renderCartPage();
  }

  function openDrawer() {
    var $drawer = $("#cart-drawer");
    if (!$drawer.length) return;
    $drawer.addClass("is-open").attr("aria-hidden", "false");
    renderDrawer();
  }

  function closeDrawer() {
    var $drawer = $("#cart-drawer");
    if (!$drawer.length) return;
    $drawer.removeClass("is-open").attr("aria-hidden", "true");
  }

  function add(productId, opts) {
    var product = window.Products.getById(productId);
    if (!product) return;

    var size = normalizeSize(opts && opts.size, product);
    var qty = parseInt((opts && opts.qty) || 1, 10);
    if (isNaN(qty) || qty < 1) qty = 1;

    var cart = readCart();
    cart = upsertItem(cart, productId, size, qty);
    writeCart(cart);
    refreshUI();
  }

  function inc(key) {
    var cart = readCart();
    var idx = findIndexByKey(cart, key);
    if (idx === -1) return;
    cart.items[idx].qty = Utils.clamp((cart.items[idx].qty || 0) + 1, 1, 99);
    writeCart(cart);
    refreshUI();
  }

  function dec(key) {
    var cart = readCart();
    var idx = findIndexByKey(cart, key);
    if (idx === -1) return;
    var next = (cart.items[idx].qty || 0) - 1;
    if (next < 1) {
      cart.items.splice(idx, 1);
    } else {
      cart.items[idx].qty = next;
    }
    writeCart(cart);
    refreshUI();
  }

  function removeByKey(key) {
    var cart = readCart();
    cart = remove(cart, key);
    writeCart(cart);
    refreshUI();
  }

  function clearAll() {
    writeCart({ items: [] });
    refreshUI();
  }

  $(function () {
    refreshUI();

    $(document).on("click", "[data-add-to-cart]", function (e) {
      e.preventDefault();
      var productId = $(this).attr("data-add-to-cart");
      var size = $(this).attr("data-size") || $(this).data("size");
      add(productId, { size: size, qty: 1 });
      openDrawer();
    });

    $(document).on("click", "[data-cart-inc]", function () {
      inc($(this).attr("data-cart-inc"));
    });

    $(document).on("click", "[data-cart-dec]", function () {
      dec($(this).attr("data-cart-dec"));
    });

    $(document).on("click", "[data-cart-remove]", function () {
      removeByKey($(this).attr("data-cart-remove"));
    });

    $(document).on("click", "[data-drawer-open]", function () {
      openDrawer();
    });

    $(document).on("click", "[data-drawer-close]", function () {
      closeDrawer();
    });

    $(document).on("click", "[data-close-and-continue]", function () {
      closeDrawer();
    });

    $(document).on("click", "#cart-drawer .drawer__backdrop", function () {
      closeDrawer();
    });

    $(document).on("click", "[data-cart-clear]", function () {
      clearAll();
    });
  });

  window.Cart = {
    read: readCart,
    add: add,
    inc: inc,
    dec: dec,
    remove: removeByKey,
    clear: clearAll,
    refreshUI: refreshUI,
    openDrawer: openDrawer,
    closeDrawer: closeDrawer,
  };
})(window);
