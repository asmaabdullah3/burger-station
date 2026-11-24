/* ==========================================
   BURGER STATION - MAIN JAVASCRIPT
   E-COMMERCE LABS 1-5
========================================== */

// ==========================================
// 1. SUPABASE CONNECTION
// ==========================================

const SUPABASE_URL =
  "https://mjxsagnhafctnrrmgzgr.supabase.co";

const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1qeHNhZ25oYWZjdG5ycm1nemdyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTExOTQ4NTYsImV4cCI6MjEwNjc3MDg1Nn0.l_k-saDC32oc5ypccDQ6Mf5NitYMGYXXB3WRKyj8EnA";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);


// ==========================================
// 2. PRODUCT DATA
// ==========================================

let products = [];
let selectedCategory = "All";

function categoryName(product) {
  return product.category?.category_name || "Other";
}


// ==========================================
// 3. BURGER PRODUCT IMAGES
// ==========================================

function getProductImage(product) {
  const imageFiles = {
    "Beef Burger": "Beef Burger.jpeg",
    "Beef Burger Meal": "Beef Burger Meal.jpeg",
    "Chicken Burger": "Chicken Burger.jpeg",
    "Chicken Burger Meal": "Chicken Burger Meal.jpeg",
    "Seasoned Potato Wedges":
      "Seasoned Potato Wedges.jpeg",
    "Spicy Chicken Burger Meal":
      "Spicy Chicken Burger Meal.jpeg"
  };

  const filename = imageFiles[product.name];

  if (filename) {
    return "images/" + encodeURIComponent(filename);
  }

  return product.image_url || "";
}


// ==========================================
// 4. LOAD PRODUCTS FROM SUPABASE
// ==========================================

async function loadProducts() {
  const productList =
    document.getElementById("product-list");

  const featured =
    document.getElementById("featured-products");

  if (!productList && !featured) return;

  if (productList) {
    productList.textContent = "Loading products...";
  }

  if (featured) {
    featured.textContent = "Loading products...";
  }

  try {
    const { data, error } = await supabaseClient
      .from("product")
      .select("*, category(category_name)")
      .order("name");

    if (error) {
      throw error;
    }

    products = data || [];

    if (featured) {
      renderProducts(products.slice(0, 6), featured);
    }

    if (productList) {
      createCategories();
      applyFilters();
    }

  } catch (error) {
    console.error("Product loading error:", error);

    const message =
      "Could not load products: " + error.message;

    if (productList) {
      productList.textContent = message;
    }

    if (featured) {
      featured.textContent = message;
    }
  }
}


// ==========================================
// 5. DISPLAY PRODUCTS
// ==========================================

function renderProducts(list, target = null) {
  const container = target ||
    document.getElementById("product-list");

  if (!container) return;

  container.innerHTML = "";

  if (list.length === 0) {
    container.textContent = "No products found.";
    return;
  }

  list.forEach(product => {
    const card = document.createElement("div");
    card.className = "product";

    // Product image
    const imagePath = getProductImage(product);

    if (imagePath) {
      const image = document.createElement("img");

      image.src = imagePath;
      image.alt = product.name;
      image.className = "product-image";

      card.appendChild(image);
    }

    // Product name
    const name = document.createElement("h3");
    name.textContent = product.name;

    // Category
    const category = document.createElement("p");
    category.textContent =
      "Category: " + categoryName(product);

    // Price
    const price = document.createElement("p");
    price.textContent =
      "AED " + Number(product.price).toFixed(2);

    // Stock
    const stock = Number(product.stock);

    const stockLabel = document.createElement("p");

    stockLabel.textContent =
      stock <= 0
        ? "Out of Stock"
        : stock <= 5
          ? "Low Stock"
          : "In Stock";

    // View details
    const details = document.createElement("a");

    details.href =
      "product-detail.html?id=" +
      encodeURIComponent(product.product_id);

    details.textContent = "View Details";

    // Add to cart
    const button = document.createElement("button");
    button.textContent = "Add to Cart";
    button.disabled = stock <= 0;

    button.addEventListener("click", () => {
      addToCart(product);
    });

    card.append(
      name,
      category,
      price,
      stockLabel,
      details,
      button
    );

    container.appendChild(card);
  });
}


// ==========================================
// 6. CATEGORY BUTTONS
// ==========================================

function createCategories() {
  const container =
    document.getElementById("category-filters") ||
    document.querySelector(".category-filters");

  if (!container) return;

  container.innerHTML = "";

  const categories = [
    "All",
    ...new Set(products.map(categoryName))
  ];

  categories.forEach(category => {
    const button = document.createElement("button");

    button.className = "category-btn";
    button.textContent = category;
    button.dataset.category = category;

    if (category === selectedCategory) {
      button.classList.add("active");
    }

    button.addEventListener("click", () => {
      selectedCategory = category;

      document
        .querySelectorAll(".category-btn")
        .forEach(btn => {
          btn.classList.toggle(
            "active",
            btn.dataset.category === category
          );
        });

      applyFilters();
    });

    container.appendChild(button);
  });
}


// ==========================================
// 7. SEARCH, FILTER AND SORT
// ==========================================

function applyFilters() {
  const searchBox =
    document.getElementById("search-box");

  const sortSelect =
    document.getElementById("sort-select");

  const term = searchBox
    ? searchBox.value.toLowerCase().trim()
    : "";

  let filtered = products.filter(product => {
    const name = String(product.name || "")
      .toLowerCase();

    const matchesSearch = name.includes(term);

    const matchesCategory =
      selectedCategory === "All" ||
      categoryName(product) === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  if (sortSelect?.value === "low-high") {
    filtered.sort(
      (a, b) => Number(a.price) - Number(b.price)
    );
  }

  if (sortSelect?.value === "high-low") {
    filtered.sort(
      (a, b) => Number(b.price) - Number(a.price)
    );
  }

  renderProducts(filtered);
}


// ==========================================
// 8. SHOPPING CART STORAGE
// ==========================================

function getCart() {
  try {
    const stored = JSON.parse(
      localStorage.getItem("cart") || "[]"
    );

    return Array.isArray(stored) ? stored : [];

  } catch (error) {
    console.error("Cart error:", error);
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(
    "cart",
    JSON.stringify(cart)
  );
}


// ==========================================
// 9. ADD TO CART
// ==========================================

function addToCart(product) {
  const stock = Number(product.stock);

  if (stock <= 0) {
    alert("This product is out of stock.");
    return;
  }

  const cart = getCart();

  const existing = cart.find(item =>
    String(item.product_id) ===
    String(product.product_id)
  );

  if (existing) {
    if (Number(existing.quantity) >= stock) {
      alert("No more stock available.");
      return;
    }

    existing.quantity += 1;
    existing.stock = stock;

  } else {
    cart.push({
      product_id: product.product_id,
      name: product.name,
      price: Number(product.price),
      stock: stock,
      quantity: 1
    });
  }

  saveCart(cart);

  alert(product.name + " added to cart!");
}


// ==========================================
// 10. REMOVE FROM CART
// ==========================================

function removeFromCart(productId) {
  const cart = getCart().filter(item =>
    String(item.product_id) !== String(productId)
  );

  saveCart(cart);
  renderCart();
}


// ==========================================
// 11. UPDATE QUANTITY
// ==========================================

function updateQuantity(productId, value) {
  const quantity = Number(value);

  if (!Number.isInteger(quantity)) {
    renderCart();
    return;
  }

  if (quantity <= 0) {
    removeFromCart(productId);
    return;
  }

  const cart = getCart();

  const item = cart.find(item =>
    String(item.product_id) === String(productId)
  );

  if (!item) return;

  if (quantity > Number(item.stock)) {
    alert("Not enough stock available.");
    renderCart();
    return;
  }

  item.quantity = quantity;

  saveCart(cart);
  renderCart();
}


// ==========================================
// 12. DISPLAY SHOPPING CART
// ==========================================

function renderCart() {
  const container =
    document.getElementById("cart-items");

  const subtotalElement =
    document.getElementById("subtotal");

  if (!container) return;

  const cart = getCart();

  container.innerHTML = "";

  let subtotal = 0;

  if (cart.length === 0) {
    container.textContent = "Your cart is empty.";

    if (subtotalElement) {
      subtotalElement.textContent = "0.00";
    }

    return;
  }

  cart.forEach(item => {
    const total =
      Number(item.price) * Number(item.quantity);

    subtotal += total;

    const row = document.createElement("div");
    row.className = "cart-item";

    const name = document.createElement("span");
    name.textContent = item.name;

    const quantity = document.createElement("input");

    quantity.type = "number";
    quantity.min = "0";
    quantity.max = String(item.stock);
    quantity.value = item.quantity;

    quantity.addEventListener("change", () => {
      updateQuantity(item.product_id, quantity.value);
    });

    const price = document.createElement("span");
    price.textContent = "AED " + total.toFixed(2);

    const remove = document.createElement("button");
    remove.textContent = "Remove";

    remove.addEventListener("click", () => {
      removeFromCart(item.product_id);
    });

    row.append(
      name,
      quantity,
      price,
      remove
    );

    container.appendChild(row);
  });

  if (subtotalElement) {
    subtotalElement.textContent =
      subtotal.toFixed(2);
  }
}


// ==========================================
// 13. REGISTRATION
// ==========================================

const registerForm =
  document.getElementById("register-form");

if (registerForm) {
  registerForm.addEventListener("submit", async event => {
    event.preventDefault();

    const email =
      document.getElementById("email").value.trim();

    const password =
      document.getElementById("password").value;

    const submitButton =
      registerForm.querySelector('button[type="submit"]');

    if (submitButton) submitButton.disabled = true;

    try {
      const { data, error } =
        await supabaseClient.auth.signUp({
          email,
          password
        });

      if (error) throw error;

      if (data.session) {
        window.location.replace("index.html");
      } else {
        alert(
          "Registration submitted! Please check your email for confirmation if required."
        );

        window.location.href = "login.html";
      }

    } catch (error) {
      alert("Registration failed: " + error.message);

    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
}


// ==========================================
// 14. LOGIN
// ==========================================

// 14. LOGIN

const loginForm =
  document.getElementById("login-form");

if (loginForm) {
  loginForm.addEventListener("submit", async event => {
    event.preventDefault();

    const email =
      document.getElementById("email").value.trim();

    const password =
      document.getElementById("password").value;

    const submitButton =
      loginForm.querySelector('button[type="submit"]');

    if (submitButton) {
      submitButton.disabled = true;
    }

    try {
      const { data, error } =
        await supabaseClient.auth.signInWithPassword({
          email,
          password
        });

      if (error) {
        throw error;
      }

      if (!data.session) {
        throw new Error("No login session was created.");
      }

      window.location.replace("index.html");

    } catch (error) {
      console.error("Login error:", error);

      alert("Login failed: " + error.message);

    } finally {
      if (submitButton) {
        submitButton.disabled = false;
      }
    }
  });
} 

// ==========================================
// 15. NAVIGATION LOGIN STATUS
// ==========================================

async function updateNavForAuth() {
  const navSlot =
    document.getElementById("auth-nav-slot");

  if (!navSlot) return;

  const { data, error } =
    await supabaseClient.auth.getSession();

  if (error) {
    console.error("Session error:", error);
  }

  navSlot.innerHTML = "";

  const user = data?.session?.user;

  if (user) {
    const logoutButton =
      document.createElement("button");

    logoutButton.textContent = "Log out";

    logoutButton.addEventListener("click", logout);

    navSlot.appendChild(logoutButton);
  }
}

// ==========================================
// 16. LOGOUT
// ==========================================

async function logout() {
  const { error } =
    await supabaseClient.auth.signOut();

  if (error) {
    alert("Logout failed: " + error.message);
    return;
  }

  window.location.replace("login.html");
}


// ==========================================
// 17. REQUIRE LOGIN
// ==========================================

async function requireLogin() {
  const { data, error } =
    await supabaseClient.auth.getUser();

  if (error || !data?.user) {
    window.location.replace("login.html");
    return null;
  }

  return data.user;
}


// ==========================================
// 18. SHOW LOGIN PAGE FIRST
// ==========================================

// ==========================================
 // 18. SHOW LOGIN PAGE FIRST
 // ==========================================

 async function checkLoginBeforeOpening() {
   const page =
     window.location.pathname.split("/").pop()
     || "index.html";

   const publicPages = [
     "login.html",
     "registration.html"
   ];

   const { data, error } =
     await supabaseClient.auth.getSession();

   if (error) {
     console.error("Session check error:", error);
   }

   const user = data?.session?.user;

   // If not logged in, open login page
   if (!user && !publicPages.includes(page)) {
     window.location.replace("login.html");
     return false;
   }

   // If already logged in, open home page
   if (user && publicPages.includes(page)) {
     window.location.replace("index.html");
     return false;
   }

   return true;
 }

 // ==========================================
 // 19. START APPLICATION
 // ==========================================

 async function startApplication() {
   try {
     const allowed =
       await checkLoginBeforeOpening();

     if (!allowed) return;

     await updateNavForAuth();
     await loadProducts();
     renderCart();

   } catch (error) {
     console.error("Application error:", error);
   }
 }

 startApplication(); 
// ==========================================
// 19. START APPLICATION
// ==========================================
async function checkLoginBeforeOpening() {
  const page =
    window.location.pathname.split("/").pop()
    || "index.html";

  const publicPages = [
    "login.html",
    "registration.html"
  ];

  const { data: sessionData, error } =
    await supabaseClient.auth.getSession();

  if (error) {
    console.error("Session error:", error);
  }

  const user = sessionData?.session?.user;

  if (!user && !publicPages.includes(page)) {
    window.location.replace("login.html");
    return false;
  }

  if (user && publicPages.includes(page)) {
    window.location.replace("index.html");
    return false;
  }

  return true;
}

startApplication();  
function scoreProduct(product, queryWords) {
  const category = product.category?.category_name || "";

  const text = `
    ${product.name}
    ${product.description || ""}
    ${category}
  `.toLowerCase();

  let score = 0;

  queryWords.forEach(word => {
    if (text.includes(word)) score += 1;
  });

  return score;
}

function extractMaxPrice(query) {
  const match = query.match(/under\s+(\d+)|below\s+(\d+)/i);
  if (!match) return null;
  return Number(match[1] || match[2]);
}

function smartSearch(query, products) {
  const maxPrice = extractMaxPrice(query);

  let candidates = maxPrice !== null
    ? products.filter(p => Number(p.price) <= maxPrice)
    : products;

  const queryWords = query.toLowerCase()
    .replace(/(?:under|below)\s+\d+/g, "")
    .split(/\s+/)
    .filter(word => word.length > 2);

  return candidates
    .map(p => ({
      product: p,
      score: scoreProduct(p, queryWords)
    }))
    .filter(r => queryWords.length === 0 || r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map(r => r.product);
}

const smartInput = document.getElementById("smart-search");

if (smartInput) {
  smartInput.addEventListener("input", async e => {
    const query = e.target.value.trim();
    const resultsDiv = document.getElementById("smart-results");

    if (query.length < 3) {
      resultsDiv.textContent = "";
      return;
    }

const { data: products, error } = await supabaseClient
      .from("product")
      .select("*, category(category_name)");

    if (error) {
      console.error(error);
      resultsDiv.textContent = "Search error";
      return;
    }

    const matches = smartSearch(query, products || []);
    resultsDiv.replaceChildren();

    if (matches.length === 0) {
      resultsDiv.textContent = "No matches. Try different words.";
      return;
    }

    matches.forEach(p => {
      const item = document.createElement("p");
      item.textContent = `${p.name} — AED ${p.price}`;
      resultsDiv.appendChild(item);
    });
  });
}