/**
 * app.js — Comportamentos globais do site (menu, busca, dropdown, carousel, footer)
 * Delegação de eventos via jQuery para funcionar com conteúdo dinâmico
 */
(function () {
  "use strict";

  // Abre menu desktop (dropdown) ou mobile (drawer) dependendo da largura da tela
  function openMenu() {
    if (window.innerWidth >= 900) {
      var $d = $(".category-menu__dropdown");
      if ($d.length) {
        var isOpen = $d.hasClass("is-open");
        $d.toggleClass("is-open").attr("aria-hidden", isOpen ? "true" : "false");
        $("[data-menu-open]").attr("aria-expanded", !isOpen ? "true" : "false");
      }
    } else {
      var $m = $("#mobile-menu");
      if ($m.length) $m.addClass("is-open").attr("aria-hidden", "false");
    }
  }

  function closeMenu() {
    $("#mobile-menu").removeClass("is-open").attr("aria-hidden", "true");
    $(".category-menu__dropdown").removeClass("is-open").attr("aria-hidden", "true");
    $("[data-menu-open]").attr("aria-expanded", "false");
  }

  // Scroll suave no carousel; usa 85% da largura visível como distância
  function scrollCarousel($carousel, dir) {
    var $track = $carousel.find(".carousel__track").first();
    if (!$track.length) return;
    var el = $track.get(0);
    var amount = Math.max(240, Math.round(el.clientWidth * 0.85));
    try {
      el.scrollBy({ left: dir * amount, behavior: "smooth" });
    } catch (e) {
      el.scrollLeft += dir * amount;
    }
  }

  $(function () {
    $(document).on("click", "[data-menu-open]", function () {
      $(".searchbar").removeClass("is-open").attr("aria-hidden", "true");
      openMenu();
    });

    $(document).on("click", "[data-menu-close]", function () {
      closeMenu();
    });

    $(document).on("click", ".mobile-menu__backdrop", function () {
      closeMenu();
    });

    $(document).on("click", "[data-search-open]", function () {
      closeMenu();
      $(".searchbar").addClass("is-open").attr("aria-hidden", "false");
      $(".searchbar input").focus();
    });

    $(document).on("click", "[data-search-close]", function () {
      $(".searchbar").removeClass("is-open").attr("aria-hidden", "true");
    });

    $(document).on("click", "[data-user-toggle]", function (e) {
      e.stopPropagation();
      var $dd = $(this).siblings(".user-menu__dropdown");
      var isOpen = $dd.hasClass("is-open");
      $dd.toggleClass("is-open").attr("aria-hidden", isOpen ? "true" : "false");
    });

    $(document).on("click", function (e) {
      if (!$(e.target).closest(".user-menu").length) {
        $(".user-menu__dropdown").removeClass("is-open").attr("aria-hidden", "true");
      }
      if (!$(e.target).closest(".category-menu").length) {
        $(".category-menu__dropdown").removeClass("is-open").attr("aria-hidden", "true");
      }
    });

    // Escape fecha todos os painéis abertos (menu, busca, dropdown, sacola)
    $(document).on("keydown", function (e) {
      if (e.key === "Escape") {
        closeMenu();
        $(".searchbar").removeClass("is-open").attr("aria-hidden", "true");
        $(".user-menu__dropdown").removeClass("is-open").attr("aria-hidden", "true");
        $(".category-menu__dropdown").removeClass("is-open").attr("aria-hidden", "true");
        if (window.Cart && window.Cart.closeDrawer) window.Cart.closeDrawer();
      }
    });

    $(document).on("click", "[data-carousel-prev]", function () {
      scrollCarousel($(this).closest(".carousel"), -1);
    });

    $(document).on("click", "[data-carousel-next]", function () {
      scrollCarousel($(this).closest(".carousel"), 1);
    });

    // Footer accordion — só funciona no mobile; no desktop as colunas ficam sempre visíveis
    $(document).on("click", ".footer__grid .footer__heading", function () {
      if (window.innerWidth >= 900) return;
      var $heading = $(this);
      var $list = $heading.next(".footer__list");
      if (!$list.length) return;

      // Close other open sections
      $(".footer__grid .footer__heading.is-open").not($heading).removeClass("is-open")
        .next(".footer__list").removeClass("is-open");

      $heading.toggleClass("is-open");
      $list.toggleClass("is-open");
    });

    var $year = $("[data-year]");
    if ($year.length) {
      $year.text(new Date().getFullYear());
    }
  });
})();
