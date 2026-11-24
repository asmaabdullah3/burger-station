document.getElementById("checkout-form")
  .addEventListener("submit", async function (e) {
    e.preventDefault();

    const name =
      document.getElementById("name").value.trim();

    const address =
      document.getElementById("address").value.trim();

    const phone =
      document.getElementById("phone").value.trim();

    if (!name || !address) {
      alert("Name and address are required.");
      return;
    }

    if (!/^[0-9+ ]{7,15}$/.test(phone)) {
      alert("Enter a valid phone number.");
      return;
    }

    await placeOrder(name, address, phone);
  });
 async function placeOrder(name, address, phone) {
  try {
    const { data: { user }, error: authError } =
      await supabaseClient.auth.getUser();

    if (authError || !user) {
      alert("Please log in first.");
      return;
    }

    const { data: customer, error: customerError } =
      await supabaseClient
        .from("customer")
        .select("customer_id")
        .eq("auth_user_id", user.id)
        .single();

    if (customerError || !customer) {
      throw new Error("Customer account not found.");
    }

    const cart = getCart();

    if (cart.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    const total = cart.reduce(
      (sum, item) =>
        sum + Number(item.price) * Number(item.quantity),
      0
    );

    const { data: order, error: orderError } =
      await supabaseClient
        .from("orderr")
        .insert({
          customer_id: customer.customer_id,
          total: total,
          status: "Pending"
        })
        .select("order_id")
        .single();

    if (orderError) throw orderError;

    const orderItems = cart.map(item => ({
      order_id: order.order_id,
      product_id: item.product_id,
      quantity: Number(item.quantity),
      price: Number(item.price)
    }));

    const { error: itemsError } =
      await supabaseClient
        .from("orderr_item")
        .insert(orderItems);

    if (itemsError) throw itemsError;

    localStorage.removeItem("cart");

   window.location.href =
  "order-confirmation.html?id=" + order.order_id;

  } catch (error) {
    console.error("Checkout error:", error);
    alert("Order failed: " + error.message);
  }
} 