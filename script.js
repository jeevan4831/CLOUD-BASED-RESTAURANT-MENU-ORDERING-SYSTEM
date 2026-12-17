/* ==========================================================================
   Kaveri Spice Pavilion — Menu, Cart, Validation & Bill Generation
   Pure Vanilla JavaScript (ES6+) · Zero External Dependencies
   ========================================================================== */

(() => {
  "use strict";

  // --------------------------------------------------------------------------
  // 1. Curated 10-Item Indian Restaurant Menu Data
  // --------------------------------------------------------------------------
  const MENU_ITEMS = [
    {
      id: 1,
      name: "Smoked Paneer Tikka",
      category: "Starters",
      diet: "veg",
      tag: "Tandoor Classic",
      price: 260,
      image: "assets/images/paneer-tikka.jpg",
      description:
        "Charcoal-grilled cottage cheese cubes marinated in hung curd, Kashmiri chilli, and aromatic garam masala with mint chutney."
    },
    {
      id: 2,
      name: "Mysore Masala Dosa",
      category: "South Indian",
      diet: "veg",
      tag: "House Favourite",
      price: 140,
      image: "assets/images/masala-dosa.jpg",
      description:
        "Crisp golden fermented crepe smeared with fiery red garlic chutney and spiced potato masala, served with sambar & chutneys."
    },
    {
      id: 3,
      name: "Old Delhi Butter Chicken",
      category: "Main Course",
      diet: "non-veg",
      tag: "Chef's Choice",
      price: 340,
      image: "assets/images/butter-chicken.jpg",
      description:
        "Tender tandoori chicken simmered in a velvety tomato-cashew gravy finished with kasuri methi and cultured butter."
    },
    {
      id: 4,
      name: "Paneer Butter Masala",
      category: "Main Course",
      diet: "veg",
      tag: "Bestseller",
      price: 280,
      image: "assets/images/paneer-butter-masala.jpg",
      description:
        "Soft malai paneer cubes folded into a rich, slow-simmered spiced tomato and butter makhani sauce."
    },
    {
      id: 5,
      name: "Hyderabadi Dum Biryani",
      category: "Rice & Biryani",
      diet: "non-veg",
      tag: "Signature Dum",
      price: 320,
      image: "assets/images/hyderabadi-biryani.jpg",
      description:
        "Long-grain saffron basmati rice layered with spiced chicken, caramelized onions, and mint, slow-cooked under dum with raita."
    },
    {
      id: 6,
      name: "Tandoori Garlic Naan Basket",
      category: "Breads",
      diet: "veg",
      tag: "2 Pieces",
      price: 90,
      image: "assets/images/garlic-naan.jpg",
      description:
        "Hand-stretched clay-oven flatbread blistered crisp and brushed with roasted garlic butter and fresh coriander."
    },
    {
      id: 7,
      name: "Amritsari Chole Bhature",
      category: "Main Course",
      diet: "veg",
      tag: "Hearty Plate",
      price: 190,
      image: "assets/images/chole-bhature.jpg",
      description:
        "Slow-cooked spiced Kabuli chickpeas paired with two fluffy golden fried bhature, pickled onions, and green chilli."
    },
    {
      id: 8,
      name: "Crispy Chicken 65",
      category: "Starters",
      diet: "non-veg",
      tag: "Spicy Crunch",
      price: 270,
      image: "assets/images/chicken-65.jpg",
      description:
        "South Indian style crispy fried chicken tossed with tempered curry leaves, mustard seeds, garlic, and crushed black pepper."
    },
    {
      id: 9,
      name: "Warm Gulab Jamun",
      category: "Desserts & Drinks",
      diet: "veg",
      tag: "Sweet Classic",
      price: 120,
      image: "assets/images/gulab-jamun.jpg",
      description:
        "Soft khoya milk dumplings steeped in warm rose-cardamom saffron syrup, garnished with slivered pistachios (2 pieces)."
    },
    {
      id: 10,
      name: "Alphonso Mango Lassi",
      category: "Desserts & Drinks",
      diet: "veg",
      tag: "Chilled",
      price: 110,
      image: "assets/images/mango-lassi.jpg",
      description:
        "Chilled velvety churned yogurt blended with ripe Alphonso mango pulp, a pinch of cardamom, and saffron strands."
    }
  ];

  const STORAGE_KEY = "ksp_cloud_cart_v1";
  const GST_HALF_RATE = 0.025; // 2.5% CGST + 2.5% SGST = 5% GST
  const DELIVERY_FEE = 30;

  // --------------------------------------------------------------------------
  // 2. Application State
  // --------------------------------------------------------------------------
  const state = {
    cart: loadCartFromStorage(), // Array of { id, qty }
    activeCategory: "All",
    activeDiet: "all",
    searchQuery: "",
    orderType: "Dine-In",
    lastOrder: null
  };

  // --------------------------------------------------------------------------
  // 3. DOM References
  // --------------------------------------------------------------------------
  const dom = {
    menuGrid: document.getElementById("menu-grid"),
    menuResultSummary: document.getElementById("menu-result-summary"),
    emptyFilterState: document.getElementById("empty-filter-state"),
    resetFiltersBtn: document.getElementById("reset-filters-btn"),
    searchInput: document.getElementById("menu-search"),
    clearSearchBtn: document.getElementById("clear-search-btn"),
    categoryTabs: document.getElementById("category-tabs"),
    dietButtons: document.querySelectorAll(".diet-btn"),

    headerCartBtn: document.getElementById("header-cart-btn"),
    headerCartCount: document.getElementById("header-cart-count"),
    headerCartTotal: document.getElementById("header-cart-total"),
    mobileMenuBtn: document.getElementById("mobile-menu-btn"),
    mainNav: document.getElementById("main-nav"),

    emptyCartState: document.getElementById("empty-cart-state"),
    cartItemsList: document.getElementById("cart-items-list"),
    billBreakdown: document.getElementById("bill-breakdown"),
    summaryItemCount: document.getElementById("summary-item-count"),
    subtotalAmount: document.getElementById("subtotal-amount"),
    cgstAmount: document.getElementById("cgst-amount"),
    sgstAmount: document.getElementById("sgst-amount"),
    deliveryFeeAmount: document.getElementById("delivery-fee-amount"),
    grandTotalAmount: document.getElementById("grand-total-amount"),

    clearCartBtn: document.getElementById("clear-cart-btn"),
    clearCartConfirm: document.getElementById("clear-cart-confirm"),
    confirmClearYes: document.getElementById("confirm-clear-yes"),
    confirmClearNo: document.getElementById("confirm-clear-no"),

    mobileCartBar: document.getElementById("mobile-cart-bar"),
    mobileCartCount: document.getElementById("mobile-cart-count"),
    mobileCartTotal: document.getElementById("mobile-cart-total"),

    checkoutForm: document.getElementById("checkout-form"),
    formAlert: document.getElementById("form-alert"),
    customerName: document.getElementById("customer-name"),
    customerPhone: document.getElementById("customer-phone"),
    tableFieldGroup: document.getElementById("table-field-group"),
    tableNumber: document.getElementById("table-number"),
    pickupFieldGroup: document.getElementById("pickup-field-group"),
    pickupSlot: document.getElementById("pickup-slot"),
    addressFieldGroup: document.getElementById("address-field-group"),
    deliveryAddress: document.getElementById("delivery-address"),
    paymentMethod: document.getElementById("payment-method"),
    specialNotes: document.getElementById("special-notes"),

    orderModalBackdrop: document.getElementById("order-modal-backdrop"),
    modalCloseBtn: document.getElementById("modal-close-btn"),
    printBillBtn: document.getElementById("print-bill-btn"),
    newOrderBtn: document.getElementById("new-order-btn"),
    confirmationSubtitle: document.getElementById("confirmation-subtitle"),

    billOrderId: document.getElementById("bill-order-id"),
    billOrderDate: document.getElementById("bill-order-date"),
    billOrderType: document.getElementById("bill-order-type"),
    billCustomerName: document.getElementById("bill-customer-name"),
    billCustomerPhone: document.getElementById("bill-customer-phone"),
    billCustomerDestination: document.getElementById("bill-customer-destination"),
    billPaymentMethod: document.getElementById("bill-payment-method"),
    billNotesRow: document.getElementById("bill-notes-row"),
    billSpecialNotes: document.getElementById("bill-special-notes"),
    billItemsTbody: document.getElementById("bill-items-tbody"),
    billSubtotal: document.getElementById("bill-subtotal"),
    billCgst: document.getElementById("bill-cgst"),
    billSgst: document.getElementById("bill-sgst"),
    billDelivery: document.getElementById("bill-delivery"),
    billGrandTotal: document.getElementById("bill-grand-total"),

    toastContainer: document.getElementById("toast-container")
  };

  // --------------------------------------------------------------------------
  // 4. Currency & Utility Helpers
  // --------------------------------------------------------------------------
  const inrFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  function formatINR(amount) {
    return inrFormatter.format(roundCurrency(amount));
  }

  function roundCurrency(value) {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }

  function findMenuItem(id) {
    return MENU_ITEMS.find((item) => item.id === id) || null;
  }

  function getCartQuantity(id) {
    const entry = state.cart.find((item) => item.id === id);
    return entry ? entry.qty : 0;
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function loadCartFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (entry) =>
          entry &&
          Number.isInteger(entry.id) &&
          Number.isInteger(entry.qty) &&
          entry.qty > 0 &&
          MENU_ITEMS.some((m) => m.id === entry.id)
      );
    } catch {
      return [];
    }
  }

  function saveCartToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
    } catch {
      // Ignore storage quota or private browsing errors gracefully
    }
  }

  function showToast(message, variant = "info") {
    const toast = document.createElement("div");
    toast.className = `toast toast-${variant}`;
    toast.textContent = message;
    dom.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
      toast.style.transition = "opacity 0.2s ease, transform 0.2s ease";
      setTimeout(() => toast.remove(), 220);
    }, 2600);
  }

  // --------------------------------------------------------------------------
  // 5. Cart Calculations
  // --------------------------------------------------------------------------
  function calculateBillTotals() {
    let totalCount = 0;
    let subtotal = 0;

    const detailedItems = state.cart
      .map((entry) => {
        const menuItem = findMenuItem(entry.id);
        if (!menuItem) return null;
        const itemTotal = roundCurrency(menuItem.price * entry.qty);
        totalCount += entry.qty;
        subtotal = roundCurrency(subtotal + itemTotal);
        return {
          ...menuItem,
          qty: entry.qty,
          itemTotal
        };
      })
      .filter(Boolean);

    const cgst = roundCurrency(subtotal * GST_HALF_RATE);
    const sgst = roundCurrency(subtotal * GST_HALF_RATE);
    const deliveryFee =
      detailedItems.length > 0 && state.orderType === "Delivery" ? DELIVERY_FEE : 0;
    const grandTotal = roundCurrency(subtotal + cgst + sgst + deliveryFee);

    return {
      detailedItems,
      totalCount,
      subtotal,
      cgst,
      sgst,
      deliveryFee,
      grandTotal
    };
  }

  // --------------------------------------------------------------------------
  // 6. Cart Mutations
  // --------------------------------------------------------------------------
  function addToCart(id) {
    const dish = findMenuItem(id);
    if (!dish) return;

    const existing = state.cart.find((item) => item.id === id);
    if (existing) {
      if (existing.qty >= 25) {
        showToast(`Maximum 25 portions per dish allowed for ${dish.name}.`, "error");
        return;
      }
      existing.qty += 1;
    } else {
      state.cart.push({ id, qty: 1 });
    }

    hideFormAlert();
    saveCartToStorage();
    renderAll();
    showToast(`Added ${dish.name} to your cart.`, "success");
  }

  function updateQuantity(id, delta) {
    const index = state.cart.findIndex((item) => item.id === id);
    if (index === -1) return;

    const dish = findMenuItem(id);
    const nextQty = state.cart[index].qty + delta;

    if (nextQty <= 0) {
      state.cart.splice(index, 1);
      if (dish) showToast(`Removed ${dish.name} from cart.`);
    } else if (nextQty > 25) {
      showToast("Maximum 25 portions per dish per order.", "error");
      return;
    } else {
      state.cart[index].qty = nextQty;
    }

    saveCartToStorage();
    renderAll();
  }

  function removeFromCart(id) {
    const dish = findMenuItem(id);
    state.cart = state.cart.filter((item) => item.id !== id);
    saveCartToStorage();
    renderAll();
    if (dish) {
      showToast(`Removed ${dish.name} from your order.`);
    }
  }

  function clearCart() {
    state.cart = [];
    dom.clearCartConfirm.classList.add("hidden");
    saveCartToStorage();
    renderAll();
    showToast("Cart cleared.");
  }

  // --------------------------------------------------------------------------
  // 7. Rendering: Menu Grid & Cart
  // --------------------------------------------------------------------------
  function getFilteredMenuItems() {
    const q = state.searchQuery.trim().toLowerCase();
    return MENU_ITEMS.filter((item) => {
      const matchesCategory =
        state.activeCategory === "All" || item.category === state.activeCategory;
      const matchesDiet = state.activeDiet === "all" || item.diet === state.activeDiet;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q);
      return matchesCategory && matchesDiet && matchesQuery;
    });
  }

  function renderMenu() {
    const filtered = getFilteredMenuItems();
    dom.menuResultSummary.textContent =
      filtered.length === MENU_ITEMS.length
        ? `Showing all ${MENU_ITEMS.length} dishes`
        : `Showing ${filtered.length} of ${MENU_ITEMS.length} dishes`;

    if (filtered.length === 0) {
      dom.menuGrid.innerHTML = "";
      dom.emptyFilterState.classList.remove("hidden");
      return;
    }

    dom.emptyFilterState.classList.add("hidden");
    dom.menuGrid.innerHTML = filtered
      .map((item) => {
        const qtyInCart = getCartQuantity(item.id);
        const isVeg = item.diet === "veg";
        const dietLabel = isVeg ? "Veg" : "Non-Veg";
        const dietDotClass = isVeg ? "veg" : "nonveg";

        const actionControl =
          qtyInCart > 0
            ? `
              <div class="qty-stepper" aria-label="Quantity controls for ${escapeHTML(item.name)}">
                <button type="button" data-action="dec" data-id="${item.id}" aria-label="Decrease quantity of ${escapeHTML(item.name)}">&minus;</button>
                <span>${qtyInCart}</span>
                <button type="button" data-action="inc" data-id="${item.id}" aria-label="Increase quantity of ${escapeHTML(item.name)}">+</button>
              </div>
            `
            : `
              <button
                type="button"
                class="btn btn-primary btn-sm"
                data-action="add"
                data-id="${item.id}"
              >
                + Add to Cart
              </button>
            `;

        return `
          <article class="food-card">
            <div class="food-card-media">
              <img
                src="${escapeHTML(item.image)}"
                alt="${escapeHTML(item.name)}"
                class="food-card-img"
                loading="lazy"
              />
              <div class="food-card-badges">
                <span class="category-chip">${escapeHTML(item.category)}</span>
                <span class="diet-badge-box">
                  <span class="fssai-dot ${dietDotClass}" aria-hidden="true"></span>
                  <span>${dietLabel}</span>
                </span>
              </div>
            </div>
            <div class="food-card-body">
              <div class="food-card-title-row">
                <h3 class="food-card-title">${escapeHTML(item.name)}</h3>
                <span class="food-card-tag">${escapeHTML(item.tag)}</span>
              </div>
              <p class="food-card-desc">${escapeHTML(item.description)}</p>
              <div class="food-card-footer">
                <div class="food-price">
                  ${formatINR(item.price)}
                  <small>Excl. 5% GST</small>
                </div>
                ${actionControl}
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderCart() {
    const totals = calculateBillTotals();
    const isEmpty = totals.detailedItems.length === 0;

    // Header & Mobile summary
    dom.headerCartCount.textContent = String(totals.totalCount);
    dom.headerCartTotal.textContent = formatINR(totals.grandTotal);
    dom.mobileCartCount.textContent =
      totals.totalCount === 1 ? "1 item" : `${totals.totalCount} items`;
    dom.mobileCartTotal.textContent = formatINR(totals.grandTotal);
    dom.mobileCartBar.classList.toggle("hidden", isEmpty);

    // Cart panel states
    dom.emptyCartState.classList.toggle("hidden", !isEmpty);
    dom.cartItemsList.classList.toggle("hidden", isEmpty);
    dom.billBreakdown.classList.toggle("hidden", isEmpty);
    dom.clearCartBtn.classList.toggle("hidden", isEmpty);

    if (isEmpty) {
      dom.cartItemsList.innerHTML = "";
      dom.clearCartConfirm.classList.add("hidden");
      return;
    }

    dom.cartItemsList.innerHTML = totals.detailedItems
      .map(
        (item) => `
        <li class="cart-item">
          <img
            src="${escapeHTML(item.image)}"
            alt="${escapeHTML(item.name)}"
            class="cart-item-thumb"
          />
          <div class="cart-item-info">
            <h4>${escapeHTML(item.name)}</h4>
            <div class="cart-item-unit">${formatINR(item.price)} &times; ${item.qty}</div>
            <div class="cart-item-controls">
              <div class="mini-stepper">
                <button
                  type="button"
                  data-cart-action="dec"
                  data-id="${item.id}"
                  aria-label="Decrease ${escapeHTML(item.name)} quantity"
                >&minus;</button>
                <span>${item.qty}</span>
                <button
                  type="button"
                  data-cart-action="inc"
                  data-id="${item.id}"
                  aria-label="Increase ${escapeHTML(item.name)} quantity"
                >+</button>
              </div>
              <button
                type="button"
                class="cart-remove-btn"
                data-cart-action="remove"
                data-id="${item.id}"
              >
                Remove
              </button>
            </div>
          </div>
          <div class="cart-item-total">${formatINR(item.itemTotal)}</div>
        </li>
      `
      )
      .join("");

    dom.summaryItemCount.textContent =
      totals.totalCount === 1 ? "1 item" : `${totals.totalCount} items`;
    dom.subtotalAmount.textContent = formatINR(totals.subtotal);
    dom.cgstAmount.textContent = formatINR(totals.cgst);
    dom.sgstAmount.textContent = formatINR(totals.sgst);
    dom.deliveryFeeAmount.textContent =
      totals.deliveryFee > 0 ? formatINR(totals.deliveryFee) : "Free (₹0.00)";
    dom.grandTotalAmount.textContent = formatINR(totals.grandTotal);
  }

  function renderAll() {
    renderMenu();
    renderCart();
  }

  // --------------------------------------------------------------------------
  // 8. Validation & Checkout Flow
  // --------------------------------------------------------------------------
  function showFormAlert(message) {
    dom.formAlert.textContent = message;
    dom.formAlert.classList.remove("hidden");
  }

  function hideFormAlert() {
    dom.formAlert.textContent = "";
    dom.formAlert.classList.add("hidden");
  }

  function setFieldError(inputEl, errorId, message) {
    const errorEl = document.getElementById(errorId);
    if (message) {
      inputEl.classList.add("is-invalid");
      if (errorEl) errorEl.textContent = message;
      return false;
    }
    inputEl.classList.remove("is-invalid");
    if (errorEl) errorEl.textContent = "";
    return true;
  }

  function validateField(fieldName) {
    switch (fieldName) {
      case "customerName": {
        const val = dom.customerName.value.trim();
        if (!val) {
          return setFieldError(
            dom.customerName,
            "error-customer-name",
            "Please enter your full name so we can label your bill."
          );
        }
        if (val.length < 2 || !/^[A-Za-z][A-Za-z\s.'-]{1,59}$/.test(val)) {
          return setFieldError(
            dom.customerName,
            "error-customer-name",
            "Please enter a valid name (letters and spaces, at least 2 characters)."
          );
        }
        return setFieldError(dom.customerName, "error-customer-name", "");
      }

      case "customerPhone": {
        const raw = dom.customerPhone.value.trim();
        if (!raw) {
          return setFieldError(
            dom.customerPhone,
            "error-customer-phone",
            "Please enter a 10-digit mobile number for order updates."
          );
        }
        if (!/^[6-9]\d{9}$/.test(raw)) {
          return setFieldError(
            dom.customerPhone,
            "error-customer-phone",
            "Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9."
          );
        }
        return setFieldError(dom.customerPhone, "error-customer-phone", "");
      }

      case "tableNumber": {
        if (state.orderType !== "Dine-In") {
          return setFieldError(dom.tableNumber, "error-table-number", "");
        }
        const val = dom.tableNumber.value.trim();
        if (!val) {
          return setFieldError(
            dom.tableNumber,
            "error-table-number",
            "Please enter your table number (e.g., 4 or T-04)."
          );
        }
        if (!/^(?:T-?)?(?:[1-9]|1\d|2[0-5])$/i.test(val)) {
          return setFieldError(
            dom.tableNumber,
            "error-table-number",
            "Please enter a valid table between 1 and 25 (e.g., T-04)."
          );
        }
        return setFieldError(dom.tableNumber, "error-table-number", "");
      }

      case "pickupSlot": {
        if (state.orderType !== "Takeaway") {
          return setFieldError(dom.pickupSlot, "error-pickup-slot", "");
        }
        if (!dom.pickupSlot.value) {
          return setFieldError(
            dom.pickupSlot,
            "error-pickup-slot",
            "Please choose when you would like to pick up your order."
          );
        }
        return setFieldError(dom.pickupSlot, "error-pickup-slot", "");
      }

      case "deliveryAddress": {
        if (state.orderType !== "Delivery") {
          return setFieldError(dom.deliveryAddress, "error-delivery-address", "");
        }
        const val = dom.deliveryAddress.value.trim();
        if (val.length < 10) {
          return setFieldError(
            dom.deliveryAddress,
            "error-delivery-address",
            "Please provide a complete street address (minimum 10 characters)."
          );
        }
        return setFieldError(dom.deliveryAddress, "error-delivery-address", "");
      }

      case "specialNotes": {
        const val = dom.specialNotes.value.trim();
        if (val.length > 120) {
          return setFieldError(
            dom.specialNotes,
            "error-special-notes",
            "Cooking instructions must be 120 characters or fewer."
          );
        }
        return setFieldError(dom.specialNotes, "error-special-notes", "");
      }

      default:
        return true;
    }
  }

  function updateOrderTypeFields() {
    dom.tableFieldGroup.classList.toggle("hidden", state.orderType !== "Dine-In");
    dom.pickupFieldGroup.classList.toggle("hidden", state.orderType !== "Takeaway");
    dom.addressFieldGroup.classList.toggle("hidden", state.orderType !== "Delivery");

    setFieldError(dom.tableNumber, "error-table-number", "");
    setFieldError(dom.pickupSlot, "error-pickup-slot", "");
    setFieldError(dom.deliveryAddress, "error-delivery-address", "");
    renderCart();
  }

  function generateOrderId() {
    const now = new Date();
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `KSP-${now.getFullYear()}-${rand}`;
  }

  function handleCheckoutSubmit(event) {
    event.preventDefault();
    hideFormAlert();

    const totals = calculateBillTotals();
    if (totals.detailedItems.length === 0) {
      showFormAlert(
        "Your cart is empty. Please add at least one dish from the menu before placing an order."
      );
      showToast("Add at least one dish to your cart first.", "error");
      return;
    }

    const checks = [
      validateField("customerName"),
      validateField("customerPhone"),
      validateField("tableNumber"),
      validateField("pickupSlot"),
      validateField("deliveryAddress"),
      validateField("specialNotes")
    ];

    if (checks.includes(false)) {
      showFormAlert("Please review the highlighted fields below before generating your bill.");
      const firstInvalid = dom.checkoutForm.querySelector(".is-invalid");
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    let destination = "";
    if (state.orderType === "Dine-In") {
      destination = `Table ${dom.tableNumber.value.trim().toUpperCase()}`;
    } else if (state.orderType === "Takeaway") {
      destination = `Counter Pickup (${dom.pickupSlot.value})`;
    } else {
      destination = dom.deliveryAddress.value.trim();
    }

    const orderSnapshot = {
      orderId: generateOrderId(),
      timestamp: new Date().toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short"
      }),
      orderType: state.orderType,
      customerName: dom.customerName.value.trim(),
      customerPhone: dom.customerPhone.value.trim(),
      destination,
      paymentMethod: dom.paymentMethod.value,
      specialNotes: dom.specialNotes.value.trim(),
      totals
    };

    state.lastOrder = orderSnapshot;
    populateBillModal(orderSnapshot);
    openOrderModal();

    // Reset active cart after confirmed order
    state.cart = [];
    saveCartToStorage();
    renderAll();
    showToast(`Order ${orderSnapshot.orderId} confirmed!`, "success");
  }

  function populateBillModal(order) {
    dom.confirmationSubtitle.textContent = `Thank you, ${order.customerName}! Order ${order.orderId} is confirmed and your bill is ready.`;
    dom.billOrderId.textContent = order.orderId;
    dom.billOrderDate.textContent = order.timestamp;
    dom.billOrderType.textContent = order.orderType;
    dom.billCustomerName.textContent = order.customerName;
    dom.billCustomerPhone.textContent = `+91 ${order.customerPhone}`;
    dom.billCustomerDestination.textContent = order.destination;
    dom.billPaymentMethod.textContent = order.paymentMethod;

    if (order.specialNotes) {
      dom.billSpecialNotes.textContent = order.specialNotes;
      dom.billNotesRow.classList.remove("hidden");
    } else {
      dom.billNotesRow.classList.add("hidden");
    }

    dom.billItemsTbody.innerHTML = order.totals.detailedItems
      .map(
        (item, idx) => `
        <tr>
          <td>${idx + 1}</td>
          <td>${escapeHTML(item.name)}</td>
          <td class="num">${item.qty}</td>
          <td class="num">${formatINR(item.price)}</td>
          <td class="num">${formatINR(item.itemTotal)}</td>
        </tr>
      `
      )
      .join("");

    dom.billSubtotal.textContent = formatINR(order.totals.subtotal);
    dom.billCgst.textContent = formatINR(order.totals.cgst);
    dom.billSgst.textContent = formatINR(order.totals.sgst);
    dom.billDelivery.textContent =
      order.totals.deliveryFee > 0 ? formatINR(order.totals.deliveryFee) : "₹0.00";
    dom.billGrandTotal.textContent = formatINR(order.totals.grandTotal);
  }

  function openOrderModal() {
    dom.orderModalBackdrop.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    dom.printBillBtn.focus();
  }

  function closeOrderModal() {
    dom.orderModalBackdrop.classList.add("hidden");
    document.body.style.overflow = "";
  }

  function resetForNewOrder() {
    closeOrderModal();
    dom.checkoutForm.reset();
    state.orderType = "Dine-In";
    updateOrderTypeFields();
    hideFormAlert();
    window.scrollTo({ top: document.getElementById("menu-section").offsetTop - 75, behavior: "smooth" });
  }

  // --------------------------------------------------------------------------
  // 9. Event Bindings
  // --------------------------------------------------------------------------
  function bindEvents() {
    // Mobile nav toggle
    dom.mobileMenuBtn.addEventListener("click", () => {
      const isOpen = dom.mainNav.classList.toggle("open");
      dom.mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
    });

    dom.mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        dom.mainNav.classList.remove("open");
        dom.mobileMenuBtn.setAttribute("aria-expanded", "false");
      });
    });

    // Header cart shortcut
    dom.headerCartBtn.addEventListener("click", () => {
      document.getElementById("order-panel").scrollIntoView({ behavior: "smooth" });
    });

    // Quick add button in hero
    document.querySelectorAll("[data-quick-add]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.getAttribute("data-quick-add"));
        addToCart(id);
      });
    });

    // Menu grid delegated clicks (Add, Inc, Dec)
    dom.menuGrid.addEventListener("click", (event) => {
      const target = event.target.closest("[data-action]");
      if (!target) return;
      const id = Number(target.getAttribute("data-id"));
      const action = target.getAttribute("data-action");
      if (action === "add") addToCart(id);
      else if (action === "inc") updateQuantity(id, 1);
      else if (action === "dec") updateQuantity(id, -1);
    });

    // Cart list delegated clicks (Inc, Dec, Remove)
    dom.cartItemsList.addEventListener("click", (event) => {
      const target = event.target.closest("[data-cart-action]");
      if (!target) return;
      const id = Number(target.getAttribute("data-id"));
      const action = target.getAttribute("data-cart-action");
      if (action === "inc") updateQuantity(id, 1);
      else if (action === "dec") updateQuantity(id, -1);
      else if (action === "remove") removeFromCart(id);
    });

    // Clear cart inline confirmation
    dom.clearCartBtn.addEventListener("click", () => {
      dom.clearCartConfirm.classList.toggle("hidden");
    });

    dom.confirmClearNo.addEventListener("click", () => {
      dom.clearCartConfirm.classList.add("hidden");
    });

    dom.confirmClearYes.addEventListener("click", clearCart);

    // Search & Filters
    dom.searchInput.addEventListener("input", () => {
      state.searchQuery = dom.searchInput.value;
      dom.clearSearchBtn.classList.toggle("hidden", !state.searchQuery.trim());
      renderMenu();
    });

    dom.clearSearchBtn.addEventListener("click", () => {
      dom.searchInput.value = "";
      state.searchQuery = "";
      dom.clearSearchBtn.classList.add("hidden");
      renderMenu();
      dom.searchInput.focus();
    });

    dom.categoryTabs.addEventListener("click", (event) => {
      const tab = event.target.closest(".category-tab");
      if (!tab) return;
      state.activeCategory = tab.getAttribute("data-category");
      dom.categoryTabs.querySelectorAll(".category-tab").forEach((el) => {
        const active = el === tab;
        el.classList.toggle("active", active);
        el.setAttribute("aria-selected", String(active));
      });
      renderMenu();
    });

    dom.dietButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeDiet = btn.getAttribute("data-diet");
        dom.dietButtons.forEach((el) => el.classList.toggle("active", el === btn));
        renderMenu();
      });
    });

    dom.resetFiltersBtn.addEventListener("click", () => {
      state.activeCategory = "All";
      state.activeDiet = "all";
      state.searchQuery = "";
      dom.searchInput.value = "";
      dom.clearSearchBtn.classList.add("hidden");

      dom.categoryTabs.querySelectorAll(".category-tab").forEach((el) => {
        const isAll = el.getAttribute("data-category") === "All";
        el.classList.toggle("active", isAll);
        el.setAttribute("aria-selected", String(isAll));
      });
      dom.dietButtons.forEach((el) => {
        el.classList.toggle("active", el.getAttribute("data-diet") === "all");
      });
      renderMenu();
    });

    // Order type change
    dom.checkoutForm.querySelectorAll('input[name="orderType"]').forEach((radio) => {
      radio.addEventListener("change", () => {
        state.orderType = radio.value;
        updateOrderTypeFields();
      });
    });

    // Live field validation
    dom.customerName.addEventListener("blur", () => validateField("customerName"));
    dom.customerPhone.addEventListener("input", () => {
      dom.customerPhone.value = dom.customerPhone.value.replace(/\D/g, "").slice(0, 10);
      if (dom.customerPhone.classList.contains("is-invalid")) {
        validateField("customerPhone");
      }
    });
    dom.customerPhone.addEventListener("blur", () => validateField("customerPhone"));
    dom.tableNumber.addEventListener("blur", () => validateField("tableNumber"));
    dom.pickupSlot.addEventListener("change", () => validateField("pickupSlot"));
    dom.deliveryAddress.addEventListener("blur", () => validateField("deliveryAddress"));
    dom.specialNotes.addEventListener("input", () => validateField("specialNotes"));

    // Checkout form submission
    dom.checkoutForm.addEventListener("submit", handleCheckoutSubmit);

    // Modal controls & Print Bill
    dom.printBillBtn.addEventListener("click", () => window.print());
    dom.modalCloseBtn.addEventListener("click", closeOrderModal);
    dom.newOrderBtn.addEventListener("click", resetForNewOrder);

    dom.orderModalBackdrop.addEventListener("click", (event) => {
      if (event.target === dom.orderModalBackdrop) {
        closeOrderModal();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !dom.orderModalBackdrop.classList.contains("hidden")) {
        closeOrderModal();
      }
    });
  }

  // --------------------------------------------------------------------------
  // 10. Initialize Application
  // --------------------------------------------------------------------------
  function init() {
    updateOrderTypeFields();
    renderAll();
    bindEvents();
  }

  init();
})();
