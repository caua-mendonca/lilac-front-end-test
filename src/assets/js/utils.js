/**
 * utils.js — Funções utilitárias compartilhadas entre módulos
 * Expõe window.Utils (formatBRL, parseQuery, clamp, productCardHTML, renderCards)
 */
(function (window) {
  "use strict";

  // Formata valor numérico para moeda brasileira (R$ 99,90)
  function formatBRL(value) {
    try {
      return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
      }).format(value);
    } catch (e) {
      return "R$ " + Number(value || 0).toFixed(2).replace(".", ",");
    }
  }

  function parseQuery(search) {
    var out = {};
    var query = (search || window.location.search || "").replace(/^\?/, "");
    if (!query) return out;

    query.split("&").forEach(function (pair) {
      var parts = pair.split("=");
      var k = decodeURIComponent(parts[0] || "").trim();
      if (!k) return;
      var v = decodeURIComponent(parts[1] || "").trim();
      out[k] = v;
    });

    return out;
  }

  function clamp(n, min, max) {
    return Math.min(max, Math.max(min, n));
  }

  // Gera o HTML de um card de produto reutilizável em grids e carousels
  function productCardHTML(p) {
    var oldPrice = formatBRL(p.priceOld || 0);
    var nowPrice = formatBRL(p.priceNow || 0);

    return (
      '<article class="product-card" aria-label="' + p.name + '">' +
        '<div class="product-card__media">' +
          (p.discountLabel ? '<span class="discount-badge">' + p.discountLabel + "</span>" : "") +
          '<a href="produto.html?id=' + encodeURIComponent(p.id) + '" aria-label="Ver detalhes de ' + p.name + '">' +
            '<img src="' + p.image + '" alt="' + p.name + '" width="302" height="302" loading="lazy" />' +
          "</a>" +
        "</div>" +
        '<div class="product-card__body">' +
          '<a class="product-card__name" href="produto.html?id=' + encodeURIComponent(p.id) + '">' +
            p.name +
          "</a>" +
          '<div class="price">' +
            '<span class="price__old">' + oldPrice + "</span>" +
            '<span class="price__now">' + nowPrice + "</span>" +
          "</div>" +
          '<span class="installments">' + (p.installments || "") + "</span>" +
        "</div>" +
      "</article>"
    );
  }

  function renderCards($target, list) {
    if (!$target.length) return;
    $target.html(list.map(productCardHTML).join(""));
  }

  window.Utils = {
    formatBRL: formatBRL,
    parseQuery: parseQuery,
    clamp: clamp,
    productCardHTML: productCardHTML,
    renderCards: renderCards,
  };
})(window);
