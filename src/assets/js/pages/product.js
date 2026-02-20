/**
 * product.js — Página de produto (PDP)
 * Preenche dados via query string (?id=camiseta-preta), monta galeria,
 * tamanhos, "compre junto" e produtos relacionados
 */
(function () {
  "use strict";

  function getDiscount(product) {
    if (!product.priceOld || !product.priceNow) return "";
    var pct = Math.round(((product.priceOld - product.priceNow) / product.priceOld) * 100);
    return pct > 0 ? pct + "% off" : "";
  }

  function buytogetherCardHTML(p, index) {
    var imgSrc = index === 0
      ? "assets/img/products/tshirt-black-selected.svg"
      : "assets/img/products/tshirt-black-unselected.svg";

    return (
      '<div class="buytogether__item" data-bt-id="' + p.id + '">' +
        '<img class="buytogether__img" src="' + imgSrc + '" alt="' + p.name + '" loading="lazy" />' +
        '<div class="buytogether__info">' +
          '<p class="buytogether__name">' + p.name + "</p>" +
          '<div class="buytogether__prices">' +
            '<span class="buytogether__old">' + Utils.formatBRL(p.priceOld || 0) + "</span>" +
            '<strong class="buytogether__now">' + Utils.formatBRL(p.priceNow || 0) + "</strong>" +
          "</div>" +
          '<span class="buytogether__installments">' + (p.installments || "") + "</span>" +
        "</div>" +
      "</div>"
    );
  }

  function sizesForCategory(category) {
    if (category === "Calçados") return ["38", "40", "42", "44"];
    if (category === "Camisetas") return ["P", "M", "G", "GG"];
    return ["U"];
  }

  $(function () {
    if (!window.Products) return;

    var q = Utils.parseQuery();
    var productId = q.id || "camiseta-preta";
    var product = Products.getById(productId) || Products.getById("camiseta-preta");
    if (!product) return;

    $("#product-breadcrumb-category").text(product.category);
    $("#product-breadcrumb-name").text(product.name);

    $("[data-cat-link]").each(function () {
      var $link = $(this);
      if ($link.attr("data-cat-link") === product.category) {
        $link.addClass("is-active");
      } else {
        $link.removeClass("is-active");
      }
    });

    document.title = product.name + " — Lilac";

    $("#product-title").text(product.name);
    $("#product-old-price").text(Utils.formatBRL(product.priceOld || 0));
    $("#product-now-price").text(Utils.formatBRL(product.priceNow || 0));

    var discount = getDiscount(product);
    $("#product-discount").text(discount);
    $("#product-installments").text(product.installments || "");

    var pixPrice = (product.priceNow || 0) * 0.9;
    $("#product-pix").text(Utils.formatBRL(pixPrice) + " (-10%)");

    var mainImage = "assets/img/products/tshirt-black-hover.svg";
    var images = [
      "assets/img/products/tshirt-black-sale.svg",
      "assets/img/products/tshirt-black-sale.svg",
      "assets/img/products/tshirt-black-sale.svg",
      "assets/img/products/tshirt-jump.svg"
    ];

    var $main = $("#product-main-img");
    var $thumbs = $("#product-thumbs");
    var isMobile = window.innerWidth < 900;

    var thumbsHTML = images.map(function (src, idx) {
      return (
        '<button type="button" class="' + (idx === 0 ? "is-active" : "") +
        '" data-thumb-idx="' + idx + '" aria-label="Ver imagem ' + (idx + 1) + '">' +
        '<img src="' + src + '" alt="" />' +
        "</button>"
      );
    }).join("");

    $thumbs.html(thumbsHTML);

    // Mobile: galeria com swipe horizontal e dots sincronizados
    if (isMobile) {
      var $gallery = $(".gallery__main");
      var currentSlide = 0;

      var slidesHTML = images.map(function (src, idx) {
        return '<img class="gallery__slide" data-slide="' + idx +
          '" src="' + src + '" alt="Imagem do produto" />';
      }).join("");

      $gallery.html(slidesHTML);

      $thumbs.on("click", "[data-thumb-idx]", function () {
        var idx = parseInt($(this).attr("data-thumb-idx"), 10);
        currentSlide = idx;
        var el = $gallery.find("[data-slide='" + idx + "']")[0];
        if (el) el.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
        $thumbs.find("button").removeClass("is-active");
        $(this).addClass("is-active");
      });

      var scrollTimer;
      $gallery.on("scroll", function () {
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(function () {
          var sl = $gallery[0].scrollLeft;
          var w = $gallery[0].offsetWidth;
          var idx = Math.round(sl / w);
          if (idx !== currentSlide && idx >= 0 && idx < images.length) {
            currentSlide = idx;
            $thumbs.find("button").removeClass("is-active");
            $thumbs.find("[data-thumb-idx='" + idx + "']").addClass("is-active");
          }
        }, 50);
      });
    // Desktop: imagem principal com troca ao clicar nos thumbnails
    } else {
      $main.attr("src", mainImage);

      function setMain(idx) {
        $main.attr("src", images[idx]);
        $thumbs.find("button").removeClass("is-active");
        $thumbs.find("[data-thumb-idx='" + idx + "']").addClass("is-active");
      }

      $thumbs.on("click", "[data-thumb-idx]", function () {
        setMain(parseInt($(this).attr("data-thumb-idx"), 10));
      });
    }

    var sizes = sizesForCategory(product.category);
    var $sizes = $("#product-sizes");
    var selectedSize = (product.defaultSize || sizes[0] || "U") + "";
    selectedSize = selectedSize.toUpperCase();

    function renderSizes() {
      $sizes.html(
        sizes.map(function (s) {
          var active = s === selectedSize ? "is-active" : "";
          return (
            '<button type="button" class="sizebtn ' + active +
            '" data-size="' + s + '" aria-label="Tamanho ' + s + '">' +
            s + "</button>"
          );
        }).join("")
      );
    }

    renderSizes();

    $sizes.on("click", "button", function () {
      selectedSize = ($(this).attr("data-size") || "U").toUpperCase();
      renderSizes();
      $("#product-buy").attr("data-size", selectedSize);
    });

    $("#product-buy").attr("data-add-to-cart", product.id).attr("data-size", selectedSize);

    // Mostra thumbnails de outros produtos da mesma categoria como opções de cor
    var sameCategory = Products.byCategory(product.category).filter(function (p) {
      return p.id !== product.id;
    }).slice(0, 4);

    var $colors = $("#product-colors");
    if (sameCategory.length) {
      $colors.html(
        sameCategory.map(function (p) {
          return (
            '<a class="details__color-thumb" href="produto.html?id=' + encodeURIComponent(p.id) + '" aria-label="' + p.name + '">' +
            '<img src="assets/img/products/tshirt-black-sale.svg" alt="' + p.name + '" />' +
            "</a>"
          );
        }).join("")
      );
    } else {
      $colors.closest(".details__colors").hide();
    }

    var allProducts = Products.all().slice(0, 4);
    var $btGrid = $("#buytogether-grid");
    $btGrid.html(allProducts.map(buytogetherCardHTML).join(""));

    var relatedIds = ["camiseta-preta", "sapato-oxford", "bolsa-tote", "oculos-sol"];
    var related = relatedIds.map(function (id) {
      return Products.getById(id);
    }).filter(Boolean);

    $("#product-related").html(related.map(Utils.productCardHTML).join(""));
  });
})();
