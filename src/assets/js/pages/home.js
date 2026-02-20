/**
 * home.js — Página inicial
 * Renderiza cards de destaques/lançamentos e configura as abas de categoria
 */
(function () {
  "use strict";

  function pickByIds(ids) {
    return (ids || [])
      .map(function (id) {
        return Products.getById(id);
      })
      .filter(Boolean);
  }

  $(function () {
    if (!window.Products) return;

    var homeIds = ["camiseta-preta", "sapato-oxford", "bolsa-tote", "oculos-sol"];
    Utils.renderCards($("#home-destaques"), pickByIds(homeIds));
    Utils.renderCards($("#home-lancamentos"), pickByIds(homeIds));

    // Configura um grupo de abas: ao clicar troca a categoria e rerenderiza os cards
    function setupTabs(attr, targetId) {
      var $tabsWrap = $("#" + targetId);
      var $tabs = $("[" + attr + "]");

      function setTab(category) {
        $tabs.removeClass("is-active");
        $tabs.filter("[" + attr + '="' + category + '"]').addClass("is-active");

        var items = Products.byCategory(category).slice(0, 2);
        Utils.renderCards($tabsWrap, items);
      }

      $tabs.on("click", function () {
        setTab($(this).attr(attr));
      });

      setTab("Camisetas");
    }

    setupTabs("data-home-tab", "home-tabs-products");
    setupTabs("data-home-tab-2", "home-tabs-products-2");
  });
})();
