// BURGER STATION - PRODUCT DETAILS

// 1. GET PRODUCT ID FROM URL

const params = new URLSearchParams(
  window.location.search
);

const productId = params.get("id");


// 2. LOAD SELECTED PRODUCT

async function loadProduct() {
  const container =
    document.getElementById("detail");

  if (!container) return;

  if (!productId || !/^\d+$/.test(productId)) {
    container.textContent = "No valid product selected.";
    return;
  }

  container.textContent = "Loading product...";

  const { data: product, error } =
    await supabaseClient
      .from("product")
      .select("*, category(category_name)")
      .eq("product_id", Number(productId))
      .single();

  if (error) {
    console.error(error);

    container.textContent =
      error.code === "PGRST116"
        ? "Product not found."
        : "Could not load product: " + error.message;

    return;
  }

  if (!product) {
    container.textContent = "Product not found.";
    return;
  }


  // 3. DISPLAY PRODUCT DETAILS

  container.innerHTML = "";

  const name = document.createElement("h2");
  name.textContent = product.name;

  const description = document.createElement("p");
  description.textContent =
    product.description || "No description available.";

  const price = document.createElement("p");
  price.textContent =
    "AED " + Number(product.price).toFixed(2);

  const category = document.createElement("p");
  category.textContent =
    "Category: " +
    (product.category?.category_name || "Other");

  const stock = document.createElement("p");

  stock.textContent =
    Number(product.stock) === 0
      ? "Out of Stock"
      : Number(product.stock) <= 5
        ? "Low Stock"
        : "In Stock";


  // 4. ADD TO CART

  const button = document.createElement("button");
  button.textContent = "Add to Cart";

  button.disabled = Number(product.stock) <= 0;

  button.addEventListener("click", () => {
    addToCart(product);
  });

  container.append(
    name,
    description,
    price,
    category,
    stock,
    button
  );
}


// 5. START PRODUCT DETAILS

loadProduct(); 