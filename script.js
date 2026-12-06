 var WHATSAPP_NUMBER = "919329701633";

function whatsappLink(message) {
  return "https://wa.me/" + 919329701633 + "?text=" + encodeURIComponent(message);
}
function rupees(amount) {
  return "₹" + amount.toLocaleString("en-IN");
}

// Shows a small message at the top of the screen for a few seconds
function showNotice(text) {
  var box = document.createElement("div");
  box.className = "notice";
  box.textContent = text;
  document.body.appendChild(box);
  setTimeout(function () { box.remove(); }, 6000);
}

// Opens WhatsApp with a ready-made message. Returns true if it was sent.
function sendToWhatsApp(message) {
  if (WHATSAPP_NUMBER === "919329701633") {
    showNotice("Set your real WhatsApp number at the top of script.js (WHATSAPP_NUMBER), then try again.");
    return false;
  }
  var link = whatsappLink(message);
  var win = window.open(link, "_blank");
  if (!win) { window.location.href = link; }   // pop-up was blocked, so open in this tab
  return true;
}

// Slides the cart panel open
function openCart() {
  var panel = document.getElementById("cart");
  if (window.bootstrap && panel) {
    bootstrap.Offcanvas.getOrCreateInstance(panel).show();
  }
}

/* ---------- 2. SHOW ONE PAGE AT A TIME ---------- */
function showPage() {
  var name = location.hash.replace("#", "") || "home";
  var pages = document.querySelectorAll(".page");
  var found = false;

  pages.forEach(function (page) {
    if (page.id === name) { found = true; }
  });
  if (!found) { name = "home"; }

  pages.forEach(function (page) {
    page.style.display = (page.id === name) ? "block" : "none";
  });

  document.querySelectorAll(".ujc-nav .nav-link").forEach(function (link) {
    link.classList.toggle("active", link.getAttribute("href") === "#" + name);
  });

  window.scrollTo(0, 0);
  document.getElementById("menu").classList.remove("show");
}
window.addEventListener("hashchange", showPage);
showPage();

/* ---------- 3. MISSING PHOTOS ---------- */
// If a photo file is not in the images folder yet, show a green leaf box instead.
function replaceBrokenImage(img) {
  if (img.classList.contains("logo")) { return; }
  var box = document.createElement("div");
  box.className = "placeholder";
  box.setAttribute("role", "img");
  box.setAttribute("aria-label", img.alt);
  box.textContent = "🌿";
  img.replaceWith(box);
}
document.querySelectorAll("img").forEach(function (img) {
  if (img.complete && img.naturalWidth === 0) {
    replaceBrokenImage(img);
  } else {
    img.addEventListener("error", function () { replaceBrokenImage(img); });
  }
});

/* ---------- 4. PRODUCT FILTER BUTTONS ---------- */
var filterButtons = document.querySelectorAll(".btn-filter");
var productCards = document.querySelectorAll(".product-col");

filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    var wanted = button.dataset.filter;
    filterButtons.forEach(function (b) { b.classList.remove("on"); });
    button.classList.add("on");
    productCards.forEach(function (card) {
      card.style.display = (wanted === "all" || card.dataset.cat === wanted) ? "" : "none";
    });
  });
});

/* ---------- 5. GREEN CRAFT BOX PLANS ---------- */
var planCards = document.querySelectorAll(".plan-card");
var planSelect = document.getElementById("planSelect");

planCards.forEach(function (card) {
  card.addEventListener("click", function () {
    planCards.forEach(function (c) { c.classList.remove("selected"); });
    card.classList.add("selected");
    planSelect.value = card.dataset.plan;
  });
});

/* ---------- 6. SHOPPING CART ---------- */
var cart = [];   // each item: { name: "...", price: 299, qty: 1 }

try {
  var saved = localStorage.getItem("ujc-cart");
  if (saved) { cart = JSON.parse(saved); }
} catch (error) {
  cart = [];
}

function addToCart(name, price) {
  var found = false;
  cart.forEach(function (item) {
    if (item.name === name) { item.qty = item.qty + 1; found = true; }
  });
  if (!found) { cart.push({ name: name, price: price, qty: 1 }); }
  updateCart();
}

function changeQuantity(index, change) {
  cart[index].qty = cart[index].qty + change;
  if (cart[index].qty <= 0) { cart.splice(index, 1); }
  updateCart();
}

function updateCart() {
  var total = 0;
  var count = 0;
  var html = "";

  cart.forEach(function (item, index) {
    total = total + item.price * item.qty;
    count = count + item.qty;
    html += '<div class="cart-row">' +
              "<span>" + item.name + "<br><small>" + rupees(item.price) + "</small></span>" +
              "<span>" +
                '<button data-index="' + index + '" data-change="-1" aria-label="Remove one">−</button> ' + item.qty +
                ' <button data-index="' + index + '" data-change="1" aria-label="Add one">+</button>' +
              "</span>" +
            "</div>";
  });
  if (cart.length === 0) {
    html = "<p>Your cart is empty. Add a kit to get started.</p>";
  }

  document.getElementById("cartItems").innerHTML = html;
  document.getElementById("cartTotal").textContent = rupees(total);
  document.getElementById("cartCount").textContent = count;

  try { localStorage.setItem("ujc-cart", JSON.stringify(cart)); } catch (error) { /* blocked */ }
}

document.querySelectorAll(".add-btn").forEach(function (button) {
  button.addEventListener("click", function () {
    addToCart(button.dataset.name, Number(button.dataset.price));
    button.textContent = "Added ✓";
    setTimeout(function () { button.textContent = "Add to cart"; }, 1200);
    openCart();
  });
});

document.getElementById("cartItems").addEventListener("click", function (event) {
  var index = event.target.dataset.index;
  if (index !== undefined) {
    changeQuantity(Number(index), Number(event.target.dataset.change));
  }
});

document.getElementById("checkoutBtn").addEventListener("click", function () {
  if (cart.length === 0) { return; }
  var message = "Hi Urban Jungle Crafts, I'd like to order:\n";
  var total = 0;
  cart.forEach(function (item) {
    message += item.qty + " x " + item.name + " - " + rupees(item.qty * item.price) + "\n";
    total = total + item.qty * item.price;
  });
  message += "Total: " + rupees(total);
  sendToWhatsApp(message);
});

/* ---------- 7. FORMS (open WhatsApp with the answers filled in) ---------- */
document.querySelectorAll(".wa-form").forEach(function (form) {
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var message = form.dataset.title + "\n";
    form.querySelectorAll("input, select, textarea").forEach(function (field) {
      if (field.value) { message += field.name + ": " + field.value + "\n"; }
    });
    if (sendToWhatsApp(message)) {
      form.reset();
    }
  });
});

/* ---------- 8. WHATSAPP LINKS ---------- */
document.querySelectorAll(".wa-link").forEach(function (link) {
  link.href = whatsappLink("Hi Urban Jungle Crafts, I have a question.");
});

/* ---------- 9. NEWSLETTER (shows a thank-you only; connect an email service later) ---------- */
document.getElementById("newsForm").addEventListener("submit", function (event) {
  event.preventDefault();
  document.getElementById("newsMessage").textContent = "Thanks for joining. We'll be in touch soon.";
  event.target.reset();
});

/* ---------- START ---------- */
updateCart();



