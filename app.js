// =========================================
// LIVE CONFIGURATION
// =========================================
const SHOP_WHATSAPP = "233543889100"; // Formatted for wa.me (no + or leading 0)
const PAYSTACK_PUBLIC_KEY = "pk_test_e4367ae63998130ebee750709743c6262ca7bf68";
const SHOP_PICKUP_MAPS = "https://maps.google.com/?q=5.6361,-0.1558";

// Default Products Catalog
const defaultProducts = [
  {
    id: "p1",
    name: "Lattafa Yara Eau de Parfum",
    category: "Perfumes",
    price: 350,
    size: "100ml",
    inStock: true,
    tag: "Bestseller",
    image: "https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "p2",
    name: "CeraVe Moisturising Cream",
    category: "Skincare",
    price: 280,
    size: "454g Tub",
    inStock: true,
    tag: "Derm Loved",
    image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "p3",
    name: "Sol de Janeiro Cheirosa 62 Mist",
    category: "Body Care",
    price: 260,
    size: "90ml",
    inStock: true,
    tag: "Trending",
    image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "p4",
    name: "Dior Sauvage Decant (Original)",
    category: "Perfumes",
    price: 450,
    size: "30ml Spray",
    inStock: true,
    tag: "Luxury",
    image: "https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "p5",
    name: "The Ordinary Niacinamide 10%",
    category: "Skincare",
    price: 195,
    size: "30ml Serum",
    inStock: true,
    tag: "Fast Mover",
    image: "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "p6",
    name: "YSL Libre Eau de Parfum",
    category: "Perfumes",
    price: 1450,
    size: "90ml",
    inStock: true,
    tag: "Signature",
    image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "p7",
    name: "Shea & Vanilla Body Oil",
    category: "Body Care",
    price: 160,
    size: "200ml",
    inStock: true,
    tag: "Glow Pick",
    image: "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "p8",
    name: "Glow Starter Gift Bundle",
    category: "Gift Bundles",
    price: 620,
    size: "3-Piece Box",
    inStock: true,
    tag: "Save GH₵ 80",
    image: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=600&q=80"
  }
];

// Load saved stock & orders from browser memory (no database needed yet!)
let products = JSON.parse(localStorage.getItem("luxe_glow_products")) || defaultProducts;
let sessionOrders = JSON.parse(localStorage.getItem("luxe_glow_orders")) || [];
let orderCounter = parseInt(localStorage.getItem("luxe_glow_counter") || "1042", 10);

function saveState() {
  localStorage.setItem("luxe_glow_products", JSON.stringify(products));
  localStorage.setItem("luxe_glow_orders", JSON.stringify(sessionOrders));
  localStorage.setItem("luxe_glow_counter", String(orderCounter));
}

// App State
let activeCategory = "All";
let searchQuery = "";
let cart = JSON.parse(localStorage.getItem("luxe_glow_cart")) || [];
let deliveryMethod = "shop_delivers";
let droppedLocation = null;
let selectedPayChannel = "MTN MoMo";
let pendingCheckoutData = null;

// =========================================
// RENDER PRODUCTS
// =========================================
function renderProducts() {
  const grid = document.getElementById("productGrid");
  const emptyState = document.getElementById("emptyState");
  const countLabel = document.getElementById("productCountLabel");

  const filtered = products.filter(p => {
    const matchCat = activeCategory === "All" || p.category === activeCategory;
    const matchSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  countLabel.textContent = `Showing ${filtered.length} product${filtered.length === 1 ? "" : "s"}`;

  if (filtered.length === 0) {
    grid.innerHTML = "";
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");
  grid.innerHTML = filtered
    .map(p => {
      const waSingleText = encodeURIComponent(
        `Hi Luxe Glow Accra! I'm interested in *${p.name}* (${p.size}) — GH₵ ${p.price.toLocaleString()}. Is it available for same-day delivery?`
      );
      return `
        <div class="group bg-white rounded-3xl border border-softBorder overflow-hidden flex flex-col hover:shadow-xl hover:border-gold/50 transition duration-300">
          <div class="relative aspect-square bg-sand overflow-hidden">
            <img
              src="${p.image}"
              onerror="this.src='https://placehold.co/500x500/F2ECE3/1F1F1F?text=${encodeURIComponent(p.name)}'"
              alt="${p.name}"
              class="w-full h-full object-cover group-hover:scale-105 transition duration-500 ${!p.inStock ? 'opacity-50 grayscale' : ''}"
            />
            <div class="absolute top-3 left-3 flex flex-col gap-1.5">
              <span class="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/95 text-charcoal shadow-sm">${p.tag}</span>
            </div>
            <div class="absolute top-3 right-3">
              ${
                p.inStock
                  ? `<span class="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-600 text-white shadow-sm">In Stock</span>`
                  : `<span class="px-2.5 py-1 rounded-full text-[10px] font-bold bg-charcoal text-white shadow-sm">Sold Out</span>`
              }
            </div>
          </div>

          <div class="p-4 flex-1 flex flex-col">
            <div class="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-gold mb-1">
              <span>${p.category}</span>
              <span class="text-charcoal/50">${p.size}</span>
            </div>
            <h3 class="font-serif-luxury text-base font-bold text-charcoal leading-snug mb-1.5 line-clamp-2">${p.name}</h3>
            <p class="text-lg font-bold text-charcoal mt-auto pt-1">GH₵ ${p.price.toLocaleString()}</p>

            <div class="grid grid-cols-12 gap-2 mt-3.5">
              <button
                onclick="addToCart('${p.id}')"
                ${!p.inStock ? 'disabled' : ''}
                class="col-span-8 py-2.5 rounded-full text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
                  p.inStock
                    ? 'bg-charcoal text-cream hover:bg-gold'
                    : 'bg-sand text-charcoal/40 cursor-not-allowed'
                }"
              >
                <i class="fa-solid ${p.inStock ? 'fa-bag-shopping' : 'fa-ban'} text-[11px]"></i>
                ${p.inStock ? 'Add to Bag' : 'Sold Out'}
              </button>
              <a
                href="https://wa.me/${SHOP_WHATSAPP}?text=${waSingleText}"
                target="_blank"
                title="1-Tap WhatsApp Inquiry"
                class="col-span-2 py-2.5 rounded-full border border-emerald-600/40 bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white transition flex items-center justify-center"
              >
                <i class="fa-brands fa-whatsapp text-sm"></i>
              </a>
              <button
                onclick="copyDmLink('${p.id}')"
                title="Copy DM Preview Link"
                class="col-span-2 py-2.5 rounded-full border border-softBorder bg-cream text-charcoal hover:border-gold hover:text-gold transition flex items-center justify-center"
              >
                <i class="fa-solid fa-link text-xs"></i>
              </button>
            </div>
          </div>
        </div>
      `;
    })
    .join("");
}

function filterCategory(cat) {
  activeCategory = cat;
  document.querySelectorAll(".cat-pill").forEach(btn => {
    if (btn.dataset.cat === cat) {
      btn.className = "cat-pill whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-medium bg-charcoal text-cream border border-charcoal transition";
    } else {
      btn.className = "cat-pill whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-medium bg-white text-charcoal border border-softBorder hover:border-gold transition";
    }
  });
  renderProducts();
}

function handleSearch(val) {
  searchQuery = val.trim();
  const dInput = document.getElementById("desktopSearch");
  const mInput = document.getElementById("mobileSearch");
  if (dInput && dInput.value !== val) dInput.value = val;
  if (mInput && mInput.value !== val) mInput.value = val;
  renderProducts();
}

function resetFilters() {
  searchQuery = "";
  document.getElementById("desktopSearch").value = "";
  document.getElementById("mobileSearch").value = "";
  filterCategory("All");
}

function toggleMobileSearch() {
  document.getElementById("mobileSearchContainer").classList.toggle("hidden");
}

function copyDmLink(productId) {
  const p = products.find(item => item.id === productId);
  if (!p) return;
  const previewText = `✨ *${p.name}* (${p.size}) — *GH₵ ${p.price.toLocaleString()}*\n100% Authentic • Same-Day Accra Delivery\nOrder here: ${window.location.href}`;
  copyToClipboard(previewText, "DM link & preview copied!");
}

// =========================================
// CART LOGIC & DRAWER
// =========================================
function addToCart(productId) {
  const p = products.find(item => item.id === productId);
  if (!p || !p.inStock) return;
  const existing = cart.find(item => item.id === productId);
  if (existing) existing.qty += 1;
  else cart.push({ id: productId, qty: 1 });
  updateCartUI();
  showToast(`${p.name} added to bag`);
}

function updateQty(productId, delta) {
  const idx = cart.findIndex(item => item.id === productId);
  if (idx === -1) return;
  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) cart.splice(idx, 1);
  updateCartUI();
}

function getCartTotals() {
  const subtotal = cart.reduce((sum, item) => {
    const p = products.find(pr => pr.id === item.id);
    return sum + (p ? p.price * item.qty : 0);
  }, 0);
  let deliveryFee = 0;
  let zoneName = "Pickup / Own Rider";
  if (deliveryMethod === "shop_delivers") {
    const sel = document.getElementById("deliveryZone");
    deliveryFee = parseInt(sel.value, 10) || 0;
    zoneName = sel.options[sel.selectedIndex].dataset.name;
  }
  return { subtotal, deliveryFee, total: subtotal + deliveryFee, zoneName };
}

function updateCartUI(localStorage.setItem("luxe_glow_cart", JSON.stringify(cart));) {
  const totalItems = cart.reduce((s, i) => s + i.qty, 0);
  document.getElementById("cartBadgeCount").textContent = totalItems;

  const emptyView = document.getElementById("cartEmptyView");
  const contentView = document.getElementById("cartContentView");
  const itemsList = document.getElementById("cartItemsList");

  if (cart.length === 0) {
    emptyView.classList.remove("hidden");
    contentView.classList.add("hidden");
    return;
  }

  emptyView.classList.add("hidden");
  contentView.classList.remove("hidden");

  itemsList.innerHTML = cart
    .map(item => {
      const p = products.find(pr => pr.id === item.id);
      if (!p) return "";
      return `
        <div class="flex items-center gap-3 bg-white p-2.5 rounded-2xl border border-softBorder">
          <img src="${p.image}" alt="${p.name}" class="w-14 h-14 rounded-xl object-cover shrink-0 bg-sand" />
          <div class="flex-1 min-w-0">
            <p class="text-xs font-bold text-charcoal truncate">${p.name}</p>
            <p class="text-[11px] text-charcoal/55">${p.size}</p>
            <p class="text-xs font-bold text-gold mt-0.5">GH₵ ${(p.price * item.qty).toLocaleString()}</p>
          </div>
          <div class="flex items-center gap-1.5 bg-cream border border-softBorder rounded-full px-2 py-1">
            <button onclick="updateQty('${p.id}', -1)" class="w-5 h-5 flex items-center justify-center text-charcoal hover:text-gold text-xs font-bold">-</button>
            <span class="text-xs font-semibold w-4 text-center">${item.qty}</span>
            <button onclick="updateQty('${p.id}', 1)" class="w-5 h-5 flex items-center justify-center text-charcoal hover:text-gold text-xs font-bold">+</button>
          </div>
        </div>
      `;
    })
    .join("");

  const { subtotal, deliveryFee, total } = getCartTotals();
  document.getElementById("cartSubtotal").textContent = `GH₵ ${subtotal.toLocaleString()}`;
  document.getElementById("cartDeliveryFee").textContent = deliveryFee === 0 ? "FREE (GH₵ 0)" : `GH₵ ${deliveryFee}`;
  document.getElementById("cartTotal").textContent = `GH₵ ${total.toLocaleString()}`;
}

function openCartDrawer() {
  updateCartUI();
  document.getElementById("cartOverlay").classList.remove("hidden");
  document.getElementById("cartDrawer").classList.remove("translate-x-full");
}

function closeCartDrawer() {
  document.getElementById("cartOverlay").classList.add("hidden");
  document.getElementById("cartDrawer").classList.add("translate-x-full");
}

function setDeliveryMethod(method) {
  deliveryMethod = method;
  const btnShop = document.getElementById("btnShopDelivers");
  const btnOwn = document.getElementById("btnOwnRider");
  const shopSec = document.getElementById("shopDeliversSection");
  const ownSec = document.getElementById("ownRiderSection");

  if (method === "shop_delivers") {
    btnShop.className = "p-3 rounded-2xl border-2 border-gold bg-white text-left transition";
    btnOwn.className = "p-3 rounded-2xl border border-softBorder bg-white/70 text-left transition hover:border-gold";
    shopSec.classList.remove("hidden");
    ownSec.classList.add("hidden");
  } else {
    btnOwn.className = "p-3 rounded-2xl border-2 border-gold bg-white text-left transition";
    btnShop.className = "p-3 rounded-2xl border border-softBorder bg-white/70 text-left transition hover:border-gold";
    ownSec.classList.remove("hidden");
    shopSec.classList.add("hidden");
  }
  updateCartUI();
}

// =========================================
// LOCATION DROP (Real Geolocation + Fallback)
// =========================================
function dropCurrentLocation() {
  const statusBox = document.getElementById("gpsStatus");
  const statusText = document.getElementById("gpsStatusText");
  const previewLink = document.getElementById("gpsPreviewLink");

  const applyDemoPin = (msg) => {
    droppedLocation = {
      lat: 5.6361,
      lng: -0.1558,
      url: "https://maps.google.com/?q=5.6361,-0.1558",
      simulated: true
    };
    statusBox.classList.remove("hidden");
    statusText.innerHTML = `<i class="fa-solid fa-check-circle mr-1"></i>${msg}`;
    previewLink.href = droppedLocation.url;
    showToast("Location pin attached to order");
  };

  if (!navigator.geolocation) {
    applyDemoPin("Demo pin set (East Legon)");
    return;
  }

  statusBox.classList.remove("hidden");
  statusText.innerHTML = `<i class="fa-solid fa-spinner fa-spin mr-1"></i>Getting GPS pin...`;

  navigator.geolocation.getCurrentPosition(
    pos => {
      const lat = pos.coords.latitude.toFixed(5);
      const lng = pos.coords.longitude.toFixed(5);
      droppedLocation = {
        lat,
        lng,
        url: `https://maps.google.com/?q=${lat},${lng}`,
        simulated: false
      };
      statusText.innerHTML = `<i class="fa-solid fa-check-circle mr-1"></i>Live GPS pin captured`;
      previewLink.href = droppedLocation.url;
      showToast("Live GPS pin added!");
    },
    () => applyDemoPin("Demo pin set (GPS blocked in browser)"),
    { timeout: 6000 }
  );
}

// =========================================
// CHECKOUT & REAL PAYSTACK TEST POPUP
// =========================================
function initiateCheckout(mode) {
  if (cart.length === 0) return;

  const name = document.getElementById("customerName").value.trim() || "Valued Customer";
  const phone = document.getElementById("customerPhone").value.trim() || "054 388 9100";
  const landmark = document.getElementById("landmarkInput").value.trim();
  const ghanaPost = document.getElementById("ghanaPostInput").value.trim().toUpperCase();

  if (deliveryMethod === "shop_delivers" && !landmark && !droppedLocation) {
    showToast("Please enter a Landmark or drop your location pin", true);
    document.getElementById("landmarkInput").focus();
    return;
  }

  const { subtotal, deliveryFee, total, zoneName } = getCartTotals();
  const itemsSnapshot = cart.map(c => {
    const p = products.find(pr => pr.id === c.id);
    return { name: p.name, size: p.size, price: p.price, qty: c.qty };
  });

  pendingCheckoutData = {
    orderId: `LG-${orderCounter++}`,
    customerName: name,
    customerPhone: phone,
    items: itemsSnapshot,
    subtotal,
    deliveryFee,
    total,
    deliveryMethod,
    zoneName,
    landmark: deliveryMethod === "own_rider" ? "Pickup / Own Rider (Boundary Rd, East Legon)" : (landmark || "See Google Maps Pin"),
    ghanaPost: ghanaPost || "Not provided",
    mapsUrl: deliveryMethod === "own_rider" ? SHOP_PICKUP_MAPS : (droppedLocation ? droppedLocation.url : `https://maps.google.com/?q=${encodeURIComponent(landmark + ", Accra, Ghana")}`),
    lat: droppedLocation ? droppedLocation.lat : 5.6361,
    lng: droppedLocation ? droppedLocation.lng : -0.1558,
    status: "New",
    createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };

  if (mode === "paystack") {
    launchPaystackCheckout(pendingCheckoutData);
  } else {
    finalizeOrder("PENDING (Pay on Confirmation)");
  }
}

function launchPaystackCheckout(orderData) {
  if (typeof PaystackPop === "undefined") {
    showToast("Paystack script didn't load. Check your internet or use WhatsApp fallback.", true);
    return;
  }

  const handler = PaystackPop.setup({
    key: PAYSTACK_PUBLIC_KEY,
    email: "maxgeoman@gmail.com", // Required by Paystack popup
    amount: orderData.total * 100, // Paystack uses pesewas (GH₵ 1 = 100)
    currency: "GHS",
    ref: orderData.orderId + "-" + Date.now(),
    channels: ["mobile_money", "card"],
    metadata: {
      custom_fields: [
        { display_name: "Customer Name", variable_name: "customer_name", value: orderData.customerName },
        { display_name: "Phone", variable_name: "customer_phone", value: orderData.customerPhone },
        { display_name: "Delivery Zone", variable_name: "delivery_zone", value: orderData.zoneName }
      ]
    },
    callback: function (response) {
      finalizeOrder(`PAID via Paystack (Ref: ${response.reference})`);
    },
    onClose: function () {
      showToast("Payment window closed", true);
    }
  });

  handler.openIframe();
}

function finalizeOrder(paymentLabel) {
  const order = { ...pendingCheckoutData, paymentLabel };
  sessionOrders.unshift(order);
  cart = [];
  saveState();
  updateCartUI();
  closeCartDrawer();
  updateAdminBadges();
  showOrderConfirmation(order);
  showToast(`Order #${order.orderId} created!`);
}

// =========================================
// ORDER CONFIRMATION & 3-WAY DISPATCH
// =========================================
function showOrderConfirmation(order) {
  document.getElementById("confirmOrderId").textContent = `Order #${order.orderId}`;
  const isPaid = order.paymentLabel.startsWith("PAID");

  const itemLines = order.items.map(i => `• ${i.qty}x ${i.name} (GH₵ ${(i.price * i.qty).toLocaleString()})`).join("\n");

  const fullWhatsAppMsg = encodeURIComponent(
    `*NEW ORDER #${order.orderId}*\nStatus: *${order.paymentLabel}*\n\n${itemLines}\n\n*Total: GH₵ ${order.total.toLocaleString()}* (${order.zoneName})\n\n*Drop-off / Pickup:*\nName: ${order.customerName} | ${order.customerPhone}\nLandmark: ${order.landmark}\nGhanaPost GPS: ${order.ghanaPost}\nMap Pin: ${order.mapsUrl}`
  );

  const riderOnlyText = `DISPATCH DROP-OFF — Order #${order.orderId}\nCustomer: ${order.customerName}\nPhone: ${order.customerPhone}\nArea: ${order.zoneName}\nLandmark: ${order.landmark}\nGPS Code: ${order.ghanaPost}\nMap Pin: ${order.mapsUrl}`;
  const riderWaMsg = encodeURIComponent(riderOnlyText);

  const uberDeepLink = `https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[latitude]=${order.lat}&dropoff[longitude]=${order.lng}`;

  document.getElementById("orderConfirmContent").innerHTML = `
    <div class="flex items-center justify-between bg-white p-3.5 rounded-2xl border border-softBorder">
      <div>
        <p class="text-[10px] uppercase tracking-wider text-charcoal/55 font-semibold">Payment Status</p>
        <p class="text-xs font-bold ${isPaid ? 'text-emerald-700' : 'text-amber-700'} mt-0.5">
          <i class="fa-solid ${isPaid ? 'fa-circle-check' : 'fa-clock'} mr-1"></i>${order.paymentLabel}
        </p>
      </div>
      <div class="text-right">
        <p class="text-[10px] uppercase tracking-wider text-charcoal/55 font-semibold">Total</p>
        <p class="text-base font-bold text-charcoal">GH₵ ${order.total.toLocaleString()}</p>
      </div>
    </div>

    <div class="bg-white p-3.5 rounded-2xl border border-softBorder space-y-1.5 text-xs">
      <p class="font-bold text-charcoal mb-1">Items</p>
      ${order.items.map(i => `<div class="flex justify-between text-charcoal/80"><span>${i.qty}x ${i.name}</span><span>GH₵ ${(i.price * i.qty).toLocaleString()}</span></div>`).join("")}
      <div class="border-t border-softBorder pt-2 mt-2 text-charcoal/70 space-y-1">
        <p><strong class="text-charcoal">Recipient:</strong> ${order.customerName} (${order.customerPhone})</p>
        <p><strong class="text-charcoal">Location:</strong> ${order.zoneName} — ${order.landmark}</p>
        <p><strong class="text-charcoal">GhanaPost GPS:</strong> ${order.ghanaPost}</p>
        <a href="${order.mapsUrl}" target="_blank" class="inline-flex items-center gap-1 text-gold font-semibold hover:underline pt-0.5">
          <i class="fa-solid fa-map-location-dot"></i> Open Google Maps Pin
        </a>
      </div>
    </div>

    <a
      href="https://wa.me/${SHOP_WHATSAPP}?text=${fullWhatsAppMsg}"
      target="_blank"
      class="w-full py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition shadow-sm"
    >
      <i class="fa-brands fa-whatsapp text-base"></i> Send Order on WhatsApp (Option A)
    </a>

    <div class="bg-sand/80 p-3.5 rounded-2xl border border-softBorder space-y-2.5">
      <p class="text-[11px] font-bold uppercase tracking-wider text-charcoal">3-Way Rider Dispatch Panel</p>
      <a
        href="https://wa.me/?text=${riderWaMsg}"
        target="_blank"
        class="w-full py-2.5 px-3 rounded-xl bg-white border border-softBorder hover:border-gold text-charcoal text-xs font-semibold flex items-center justify-center gap-2 transition"
      >
        <i class="fa-solid fa-share text-gold"></i> Forward to Trusted Dispatch Rider
      </a>
      <div class="grid grid-cols-2 gap-2">
        <a
          href="${uberDeepLink}"
          target="_blank"
          class="py-2.5 px-3 rounded-xl bg-black text-white text-xs font-semibold flex items-center justify-center gap-1.5 hover:opacity-90 transition"
        >
          <i class="fa-solid fa-car-side"></i> Open in Uber
        </a>
        <a
          href="https://bolt.eu/"
          target="_blank"
          class="py-2.5 px-3 rounded-xl bg-[#34D186] text-charcoal text-xs font-bold flex items-center justify-center gap-1.5 hover:opacity-90 transition"
        >
          <i class="fa-solid fa-bolt"></i> Open in Bolt
        </a>
      </div>
      <button
        onclick='copyToClipboard(${JSON.stringify(riderOnlyText)}, "Rider details copied!")'
        class="w-full py-2 rounded-xl bg-charcoal/5 hover:bg-charcoal/10 text-charcoal text-[11px] font-semibold flex items-center justify-center gap-1.5 transition"
      >
        <i class="fa-solid fa-copy"></i> Copy Rider Details (Fallback)
      </button>
    </div>
  `;

  document.getElementById("orderConfirmModal").classList.remove("hidden");
}

function closeOrderConfirmModal() {
  document.getElementById("orderConfirmModal").classList.add("hidden");
}

// =========================================
// VENDOR ADMIN MODE (Saves to localStorage)
// =========================================
const DEV_PIN = "1234"; // Change this anytime
let isDevUnlocked = false;

function openVendorAdmin() {
  if (!isDevUnlocked) {
    const entered = prompt("Enter Dev Mode PIN to access Vendor Admin:");
    if (entered !== DEV_PIN) {
      if (entered !== null) showToast("Incorrect PIN", true);
      return;
    }
    isDevUnlocked = true;
    showToast("Dev Mode Unlocked!");
  }

  renderAdminStock();
  renderAdminOrders();
  document.getElementById("adminOverlay").classList.remove("hidden");
  document.getElementById("adminDrawer").classList.remove("-translate-x-full");
}

function closeVendorAdmin() {
  document.getElementById("adminOverlay").classList.add("hidden");
  document.getElementById("adminDrawer").classList.add("-translate-x-full");
}

function switchAdminTab(tab) {
  const stockBtn = document.getElementById("tabStockBtn");
  const ordersBtn = document.getElementById("tabOrdersBtn");
  const stockTab = document.getElementById("adminStockTab");
  const ordersTab = document.getElementById("adminOrdersTab");

  if (tab === "stock") {
    stockBtn.className = "flex-1 py-3 text-xs font-bold border-b-2 border-gold text-charcoal";
    ordersBtn.className = "flex-1 py-3 text-xs font-semibold border-b-2 border-transparent text-charcoal/60 hover:text-charcoal";
    stockTab.classList.remove("hidden");
    ordersTab.classList.add("hidden");
  } else {
    ordersBtn.className = "flex-1 py-3 text-xs font-bold border-b-2 border-gold text-charcoal";
    stockBtn.className = "flex-1 py-3 text-xs font-semibold border-b-2 border-transparent text-charcoal/60 hover:text-charcoal";
    ordersTab.classList.remove("hidden");
    stockTab.classList.add("hidden");
  }
}

function toggleProductStock(productId) {
  const p = products.find(item => item.id === productId);
  if (!p) return;
  p.inStock = !p.inStock;
  saveState();
  renderProducts();
  renderAdminStock();
  showToast(`${p.name} marked ${p.inStock ? "In Stock" : "Sold Out"}`);
}

function renderAdminStock() {
  const list = document.getElementById("adminStockList");
  list.innerHTML = products
    .map(
      p => `
      <div class="flex items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-softBorder">
        <div class="flex items-center gap-3 min-w-0">
          <img src="${p.image}" alt="${p.name}" class="w-11 h-11 rounded-xl object-cover shrink-0 bg-sand" />
          <div class="min-w-0">
            <p class="text-xs font-bold text-charcoal truncate">${p.name}</p>
            <p class="text-[11px] text-gold font-semibold">GH₵ ${p.price.toLocaleString()}</p>
          </div>
        </div>
        <button
          onclick="toggleProductStock('${p.id}')"
          class="shrink-0 px-3 py-1.5 rounded-full text-[11px] font-bold transition ${
            p.inStock
              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
              : 'bg-charcoal text-cream hover:bg-charcoal/80'
          }"
        >
          ${p.inStock ? 'In Stock' : 'Sold Out'}
        </button>
      </div>
    `
    )
    .join("");
}

function updateOrderStatus(orderId, newStatus) {
  const ord = sessionOrders.find(o => o.orderId === orderId);
  if (!ord) return;
  ord.status = newStatus;
  saveState();
  renderAdminOrders();
  showToast(`Order #${orderId} → ${newStatus}`);
}

function updateAdminBadges() {
  const count = sessionOrders.length;
  document.getElementById("adminOrderCount").textContent = count;
  const badge = document.getElementById("adminOrderBadge");
  badge.textContent = count;
  if (count > 0) badge.classList.remove("hidden");
}

function renderAdminOrders() {
  const list = document.getElementById("adminOrdersList");
  if (sessionOrders.length === 0) {
    list.innerHTML = `
      <div class="text-center py-10 bg-white rounded-2xl border border-softBorder">
        <i class="fa-solid fa-receipt text-2xl text-gold/50 mb-2"></i>
        <p class="text-xs font-semibold text-charcoal">No orders placed yet</p>
        <p class="text-[11px] text-charcoal/55 mt-1">Place a test order in the Bag to see it appear here.</p>
      </div>
    `;
    return;
  }

  list.innerHTML = sessionOrders
    .map(
      o => `
      <div class="bg-white p-3.5 rounded-2xl border border-softBorder space-y-2.5">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-xs font-bold text-charcoal">#${o.orderId} • ${o.customerName}</p>
            <p class="text-[10px] text-charcoal/55">${o.createdAt} • ${o.zoneName}</p>
          </div>
          <span class="text-xs font-bold text-gold">GH₵ ${o.total.toLocaleString()}</span>
        </div>
        <p class="text-[10px] font-semibold ${o.paymentLabel.startsWith('PAID') ? 'text-emerald-700' : 'text-amber-700'}">
          ${o.paymentLabel}
        </p>
        <div class="flex items-center gap-1.5 pt-1">
          ${['New', 'Dispatched', 'Delivered']
            .map(
              st => `
              <button
                onclick="updateOrderStatus('${o.orderId}', '${st}')"
                class="flex-1 py-1.5 rounded-lg text-[10px] font-bold transition ${
                  o.status === st
                    ? 'bg-charcoal text-cream'
                    : 'bg-sand text-charcoal/70 hover:bg-gold/20'
                }"
              >
                ${st}
              </button>
            `
            )
            .join("")}
        </div>
        <button
          onclick='showOrderConfirmation(sessionOrders.find(x => x.orderId === "${o.orderId}"))'
          class="w-full py-1.5 rounded-lg border border-softBorder text-[10px] font-semibold text-charcoal hover:border-gold transition"
        >
          Open Dispatch Panel (WhatsApp / Uber / Bolt)
        </button>
      </div>
    `
    )
    .join("");
}

// =========================================
// UTILITIES
// =========================================
function copyToClipboard(text, message) {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand("copy");
    showToast(message);
  } catch (e) {
    showToast("Could not copy text", true);
  }
  document.body.removeChild(textarea);
}

let toastTimer;
function showToast(msg, isError = false) {
  const toast = document.getElementById("toast");
  const icon = document.getElementById("toastIcon");
  const msgEl = document.getElementById("toastMsg");
  msgEl.textContent = msg;
  icon.className = isError
    ? "fa-solid fa-circle-exclamation text-amber-400"
    : "fa-solid fa-check-circle text-gold";
  toast.classList.remove("opacity-0", "translate-y-3", "pointer-events-none");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add("opacity-0", "translate-y-3", "pointer-events-none");
  }, 2600);
}

// Initialize Storefront
window.addEventListener("DOMContentLoaded", () => {
  renderProducts();
  updateCartUI();
  updateAdminBadges();
});