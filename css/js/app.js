const products = [
    {
        id: 1,
        name: "Beef Burger",
        category: "burgers",
        price:35,
        stock: 10
    },

    {
        id: 2,
        name: "Chicken Burger Meal",
        category: "meals",
        price: 40,
        stock: 25
    },

    {
        id: 3,
        name: "Spicy Chicken Burger",
        category: "chicken",
        price: 45,
        stock: 0
    },
     {
        id: 4,
        name: "Beef Burger Meal",
        category: "Meal",
        price: 40,
        stock: 4
    },

    {
        id: 5,
        name: "Chicken Burger Meal",
        category: "Meal",
        price: 40,
        stock: 8
    },

    {
        id: 6,
        name: "Double Beef Burger",
        category: "Beef",
        price: 45,
        stock: 25
    },

    {
        id: 7,
        name: "Classic Beef Burger",
        category: "Beef",
        price: 35,
        stock: 3
    },

    {
        id: 8,
        name: "Classic Chicken Burger",
        category: "Chiken",
        price: 35,
        stock: 20
    },

    {
        id: 9,
        name: "Seasoned Potato Wedges",
        category: "potatos",
        price: 20,
        stock: 6
    },

    {
        id: 10,
        name: "French Fries",
        category: "potatos",
        price: 10,
        stock: 0
    },

    {
        id: 11,
        name: "Cheese Fries",
        category: "potatos",
        price: 25,
        stock: 5
    },

    {
        id: 12,
        name: "Coca Cola",
        category: "drinks",
        price: 8,
        stock: 12
    },

    {
        id: 13,
        name: "Pepsi",
        category: "drinks",
        price: 8,
        stock: 2
    },

    {
        id: 14,
        name: "Orange Juice",
        category: "drinks",
        price: 5,
        stock: 7
    },

    {
        id: 15,
        name: "water",
        category: "drinks",
        price: 1,
        stock: 10
    },

    {
        id: 16,
        name: "Spicy Beef Burger",
        category: "beef",
        price: 1899,
        stock: 0
    },

    {
        id: 17,
        name: "Family Meal",
        category: "meal",
        price: 99,
        stock: 1
    }
];

function renderProducts(list) { 
  const container = document.getElementById("product-list"); 
  container.innerHTML = ""; 
  if (list.length === 0) { 
    container.innerHTML = "<p>No products match your search.</p>"; 
    return; 
  } 
  list.forEach(prod => { 
    const stockLabel = prod.stock === 0 ? "Out of Stock" 
      : prod.stock <= 5 ? "Low Stock" : "In Stock"; 
    container.innerHTML += ` 
      <div class="product"> 
        <h3>${prod.name}</h3> 
        <p>AED ${prod.price.toLocaleString()}</p> 
        <p class="stock">${stockLabel}</p> 
        <button ${prod.stock === 0 ? "disabled" : ""}>Add to Cart</button> 
      </div>`; 
  }); 
} 
renderProducts(products);
document.getElementById("search-box").addEventListener("input", e => { 
  const term = e.target.value.toLowerCase(); 
  renderProducts(products.filter(p => p.name.toLowerCase().includes(term))); 
});
document.querySelectorAll(".category-bth").forEach(btn => { 
  btn.addEventListener("click", () => { 
    const cat = btn.dataset.category; 
    renderProducts(cat === "All" ? products : products.filter(p => p.category === 
cat)); 
  }); 
}); 
document.getElementById("sort-select").addEventListener("change", e => { 
  let sorted = [...products]; 
  if (e.target.value === "low-high") sorted.sort((a, b) => a.price - b.price); 
  if (e.target.value === "high-low") sorted.sort((a, b) => b.price - a.price); 
  renderProducts(sorted); 
}); 