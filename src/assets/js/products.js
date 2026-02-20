(function (window) {
  "use strict";

  var PRODUCTS = [
    {
      id: "camiseta-preta",
      name: "Camiseta preta unissex gola careca",
      category: "Camisetas",
      priceNow: 79.92,
      priceOld: 99.9,
      installments: "3x de R$ 26,63 sem juros",
      image: "assets/img/products/tshirt-black.svg",
      images: ["assets/img/products/tshirt-black.svg"],
      defaultSize: "G",
      flags: ["featured", "new"],
    },
    {
      id: "sapato-oxford",
      name: "Sapato oxford de couro bico arredondado",
      category: "Calçados",
      priceNow: 400.0,
      priceOld: 450.9,
      installments: "6x de R$ 66,66 sem juros",
      image: "assets/img/products/shoes-oxford.svg",
      images: ["assets/img/products/shoes-oxford.svg"],
      defaultSize: "42",
      flags: ["featured", "new"],
    },
    {
      id: "bolsa-tote",
      name: "Bolsa tote em tecido alças duplas",
      category: "Bolsas",
      priceNow: 99.9,
      priceOld: 150.9,
      installments: "3x de R$ 33,30 sem juros",
      image: "assets/img/products/bag-tote.svg",
      images: ["assets/img/products/bag-tote.svg"],
      defaultSize: "U",
      flags: ["featured"],
    },
    {
      id: "oculos-sol",
      name: "Óculos de sol preto com lente UV",
      category: "Óculos",
      priceNow: 99.9,
      priceOld: 150.9,
      installments: "3x de R$ 33,30 sem juros",
      image: "assets/img/products/sunglasses-round.svg",
      images: ["assets/img/products/sunglasses-round.svg"],
      defaultSize: "U",
      flags: ["featured", "new"],
    },
    {
      id: "camiseta-tiedye",
      name: "Camiseta tie-dye lilac",
      category: "Camisetas",
      priceNow: 119.9,
      priceOld: 149.9,
      installments: "3x de R$ 39,96 sem juros",
      image: "assets/img/products/tshirt-black.svg",
      images: ["assets/img/products/tshirt-black.svg"],
      defaultSize: "M",
      flags: ["hero", "new"],
    },
    {
      id: "jaqueta-winter",
      name: "Jaqueta winter 2024 oversized",
      category: "Camisetas",
      priceNow: 219.9,
      priceOld: 269.9,
      installments: "6x de R$ 36,65 sem juros",
      image: "assets/img/products/tshirt-black.svg",
      images: ["assets/img/products/tshirt-black.svg"],
      defaultSize: "GG",
      flags: ["new"],
    },
    {
      id: "bolsa-minimal",
      name: "Bolsa minimal style com fecho magnético",
      category: "Bolsas",
      priceNow: 149.9,
      priceOld: 189.9,
      installments: "3x de R$ 49,96 sem juros",
      image: "assets/img/products/bag-tote.svg",
      images: ["assets/img/products/bag-tote.svg"],
      defaultSize: "U",
      flags: ["new"],
    },
    {
      id: "oculos-redondo",
      name: "Óculos redondo com lente degradê",
      category: "Óculos",
      priceNow: 129.9,
      priceOld: 159.9,
      installments: "3x de R$ 43,30 sem juros",
      image: "assets/img/products/sunglasses-round.svg",
      images: ["assets/img/products/sunglasses-round.svg"],
      defaultSize: "U",
      flags: ["new"],
    },
  ];

  function all() {
    return PRODUCTS.slice();
  }

  function getById(id) {
    for (var i = 0; i < PRODUCTS.length; i++) {
      if (PRODUCTS[i].id === id) return PRODUCTS[i];
    }
    return null;
  }

  function byCategory(category) {
    return PRODUCTS.filter(function (p) {
      return p.category === category;
    });
  }

  function pickByFlag(flag, limit) {
    var arr = PRODUCTS.filter(function (p) {
      return (p.flags || []).indexOf(flag) !== -1;
    });
    if (typeof limit === "number") return arr.slice(0, limit);
    return arr;
  }

  window.Products = {
    all: all,
    getById: getById,
    byCategory: byCategory,
    pickByFlag: pickByFlag,
  };
})(window);
