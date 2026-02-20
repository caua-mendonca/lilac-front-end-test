/**
 * category.js — Página de categoria (listagem)
 * Filtra produtos por categoria via query string (?cat=Camisetas),
 * implementa paginação "carregar mais" e painel de filtros (preço, tamanho, cor, material)
 */
(function () {
  "use strict";

  var COLS = 4;
  var ROWS = 4;
  var ITEMS_PER_PAGE = COLS * ROWS;
  var currentPage = 1;
  var currentCategory = "Camisetas";
  var allItems = [];

  // Repete os produtos para preencher a grade quando a categoria tem poucos itens
  function repeatToFill(arr, total) {
    if (!arr.length) return [];
    var result = [];
    while (result.length < total) {
      result.push(arr[result.length % arr.length]);
    }
    return result;
  }

  function renderGrid(items) {
    var $grid = $("#category-grid");
    if (!$grid.length) return;

    if (!items.length) {
      $grid.html('<p class="catpage__empty">Nenhum produto encontrado nesta categoria.</p>');
      return;
    }

    $grid.html(items.map(Utils.productCardHTML).join(""));
  }

  function setCategory(category) {
    currentCategory = category;
    currentPage = 1;

    var base = Products.byCategory(category);
    allItems = repeatToFill(base, Math.max(ITEMS_PER_PAGE, base.length));

    var $title = $("#catpage-title");
    var $breadcrumb = $("#breadcrumb-cat");
    if ($title.length) $title.text(category);
    if ($breadcrumb.length) $breadcrumb.text(category);

    document.title = category + " — Lilac";

    $("[data-cat-link]").each(function () {
      var $link = $(this);
      if ($link.attr("data-cat-link") === category) {
        $link.addClass("is-active");
      } else {
        $link.removeClass("is-active");
      }
    });

    renderGrid(allItems);
  }

  function loadMore() {
    currentPage++;
    var base = Products.byCategory(currentCategory);
    var total = currentPage * ITEMS_PER_PAGE;
    allItems = repeatToFill(base, total);
    renderGrid(allItems);
  }

  $(function () {
    if (!window.Products) return;

    var params = Utils.parseQuery();
    var cat = params.cat || "Camisetas";

    var validCategories = ["Camisetas", "Calçados", "Bolsas", "Óculos"];
    if (validCategories.indexOf(cat) === -1) {
      cat = "Camisetas";
    }

    setCategory(cat);

    $(document).on("click", "#load-more-btn", function () {
      loadMore();
    });

    // Dual range slider de preço — dois inputs range sobrepostos com barra de preenchimento
    var $priceMin = $("#price-min");
    var $priceMax = $("#price-max");
    var $rangeFill = $("#range-fill");
    var $labelMin = $("#price-label-min");
    var $labelMax = $("#price-label-max");
    function updateRangeFill() {
      var min = parseInt($priceMin.val(), 10);
      var max = parseInt($priceMax.val(), 10);
      var rangeMin = parseInt($priceMin.attr("min"), 10);
      var rangeMax = parseInt($priceMin.attr("max"), 10);
      var total = rangeMax - rangeMin;

      var left = ((min - rangeMin) / total) * 100;
      var right = ((max - rangeMin) / total) * 100;

      $rangeFill.css({ left: left + "%", width: (right - left) + "%" });
      $labelMin.text(Utils.formatBRL(min));
      $labelMax.text(Utils.formatBRL(max));
    }

    if ($priceMin.length && $priceMax.length) {
      $priceMin.on("input", function () {
        var min = parseInt($priceMin.val(), 10);
        var max = parseInt($priceMax.val(), 10);
        if (min > max) $priceMin.val(max);
        updateRangeFill();
      });

      $priceMax.on("input", function () {
        var min = parseInt($priceMin.val(), 10);
        var max = parseInt($priceMax.val(), 10);
        if (max < min) $priceMax.val(min);
        updateRangeFill();
      });

      updateRangeFill();
    }

    function toggleFilterPanel() {
      var $panel = $("#filter-panel");
      var $btn = $("[data-filter-toggle]").first();
      var isOpen = !$panel.prop("hidden");

      if (isOpen) {
        $panel.prop("hidden", true);
        $btn.attr("aria-expanded", "false");
      } else {
        $panel.prop("hidden", false);
        $btn.attr("aria-expanded", "true");
        renderTags();
      }
    }

    // Atualiza as tags visuais dos filtros ativos na barra superior do painel
    function renderTags() {
      var $tags = $("#filter-tags");
      var html = '<strong class="filters__bar-label">Filtrar por</strong>';

      $("[data-filter-size].is-active, [data-filter-color].is-active, [data-filter-material].is-active").each(function () {
        var label = $(this).attr("data-filter-size") || $(this).attr("data-filter-color") || $(this).attr("data-filter-material");
        html += '<span class="filters__tag">' + label +
          ' <button class="filters__tag-remove" type="button" data-remove-tag="' + label + '" aria-label="Remover ' + label + '">&times;</button></span>';
      });

      $tags.html(html);
    }

    $(document).on("click", "[data-filter-toggle]", function () {
      toggleFilterPanel();
    });

    $(document).on("click", "[data-filter-size]", function () {
      $(this).toggleClass("is-active");
      $(this).attr("aria-pressed", $(this).hasClass("is-active") ? "true" : "false");
      renderTags();
    });

    $(document).on("click", "[data-filter-color]", function () {
      $(this).toggleClass("is-active");
      $(this).attr("aria-pressed", $(this).hasClass("is-active") ? "true" : "false");
      renderTags();
    });

    $(document).on("click", "[data-filter-material]", function () {
      $(this).toggleClass("is-active");
      $(this).attr("aria-pressed", $(this).hasClass("is-active") ? "true" : "false");
      renderTags();
    });

    $(document).on("click", "[data-remove-tag]", function () {
      var label = $(this).attr("data-remove-tag");
      $('[data-filter-size="' + label + '"], [data-filter-color="' + label + '"], [data-filter-material="' + label + '"]')
        .removeClass("is-active")
        .attr("aria-pressed", "false");
      renderTags();
    });

    $(document).on("click", "[data-filter-clear]", function () {
      $("[data-filter-size], [data-filter-color], [data-filter-material]")
        .removeClass("is-active")
        .attr("aria-pressed", "false");
      renderTags();
    });
  });
})();
