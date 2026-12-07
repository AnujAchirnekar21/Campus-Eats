/* =========================================================
   CampusEats — QueueX Interactive Prototype Logic
   Single synchronized state across Student, Staff,
   Queue Intelligence, and Admin views.
   ========================================================= */

(function () {
  "use strict";

  const STORAGE_KEY = "campuseats_queuex_state_v1";

  const COUNTERS = [
    { id: "C1", name: "Counter 1 · Snacks", categories: ["Snacks"], speedFactor: 1.0 },
    { id: "C2", name: "Counter 2 · Meals", categories: ["Meals"], speedFactor: 1.15 },
    { id: "C3", name: "Counter 3 · Express & Chai", categories: ["Beverages", "Snacks"], speedFactor: 0.85 },
    Allow check PC local network IP address?
    the auto-run safety check did not complete
    
    Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.InterfaceAlias -notmatch 'Loopback' -and $_.IPAddress -notlike '169.254.*' } | Select-Object InterfaceAlias, IPAddress
    
  ];

  const TIMETABLE_SLOTS = [
    {
      id: "slot-1030",
      time: "10:30 AM",
      title: "Morning Short Break",
      departments: "FY B.Tech + BCA (≈ 180 students)",
      expectedOrders: 48,
      alertItem: "Masala Chai (40 cups) & Samosa Plate (35 plates)",
      note: "High beverage velocity; route single-tea orders to Counter 3 Express.",
    },
    {
      id: "slot-1230",
      time: "12:30 PM",
      title: "Peak Lunch Rush",
      departments: "CSE, ECE, Mech & MBA (≈ 520 students)",
      expectedOrders: 142,
      alertItem: "Mini Thali (55 trays), Veg Maggie (45 bowls), Paneer Roll (40 pcs)",
      note: "Peak congestion window. Pre-batch boiled noodles and thali base 20 min prior.",
    },
    {
      id: "slot-1515",
      time: "03:15 PM",
      title: "Afternoon Tea Break",
      departments: "Lab Batches & Commerce (≈ 210 students)",
      expectedOrders: 62,
      alertItem: "Cold Coffee (38 glasses) & Bun Maska (30 pcs)",
      note: "Moderate rush; ideal window to wind down morning snack inventory.",
    },
    {
      id: "slot-1645",
      time: "04:45 PM",
      title: "Post-College Wind-Down",
      departments: "Hostelers & Sports Teams (≈ 120 students)",
      expectedOrders: 34,
      alertItem: "Veg Sandwich (20 pcs) & Masala Chai (25 cups)",
      note: "Cook-to-order mode recommended to avoid end-of-day food wastage.",
    },
  ];

  const HOURLY_FORECAST = [
    { hour: "09 AM", orders: 22, peak: false },
    { hour: "10 AM", orders: 54, peak: false },
    { hour: "11 AM", orders: 31, peak: false },
    { hour: "12 PM", orders: 142, peak: true },
    { hour: "01 PM", orders: 96, peak: true },
    { hour: "03 PM", orders: 62, peak: false },
  ];

  function createInitialState() {
    return {
      nextDigitalSeq: 26,
      nextPhysicalSeq: 103,
      selectedCategory: "All",
      staffStatusFilter: "Active",
      activeTab: "student",
      selectedTimetableId: "slot-1230",
      trackedTokenId: "QX-024",
      cart: [],
      menu: [
        { id: "m1", name: "Samosa Plate (2 pcs)", category: "Snacks", price: 30, prepMin: 2, stock: 28, soldToday: 64, recommendedDaily: 90 },
        { id: "m2", name: "Veg Maggie Bowl", category: "Snacks", price: 45, prepMin: 4, stock: 19, soldToday: 52, recommendedDaily: 70 },
        { id: "m3", name: "Paneer Tikka Roll", category: "Meals", price: 75, prepMin: 5, stock: 14, soldToday: 38, recommendedDaily: 50 },
        { id: "m4", name: "Campus Mini Thali", category: "Meals", price: 90, prepMin: 6, stock: 12, soldToday: 44, recommendedDaily: 55 },
        { id: "m5", name: "Masala Chai", category: "Beverages", price: 15, prepMin: 1, stock: 42, soldToday: 88, recommendedDaily: 120 },
        { id: "m6", name: "Cold Coffee", category: "Beverages", price: 50, prepMin: 3, stock: 16, soldToday: 34, recommendedDaily: 48 },
        { id: "m7", name: "Grilled Veg Sandwich", category: "Snacks", price: 55, prepMin: 4, stock: 9, soldToday: 29, recommendedDaily: 38 },
        { id: "m8", name: "Bun Maska", category: "Beverages", price: 25, prepMin: 1, stock: 0, soldToday: 25, recommendedDaily: 25 },
      ],
      orders: [
        {
          id: "QX-019",
          channel: "Digital",
          counterId: "C1",
          status: "Ready",
          items: [{ id: "m1", name: "Samosa Plate (2 pcs)", qty: 2, price: 30, prepMin: 2 }],
          groupMembers: null,
          createdAt: Date.now() - 11 * 60000,
        },
        {
          id: "PHY-101",
          channel: "Physical",
          counterId: "C3",
          status: "Ready",
          items: [{ id: "m5", name: "Masala Chai", qty: 1, price: 15, prepMin: 1 }],
          groupMembers: null,
          createdAt: Date.now() - 9 * 60000,
        },
        {
          id: "QX-020",
          channel: "Digital",
          counterId: "C2",
          status: "Preparing",
          items: [{ id: "m4", name: "Campus Mini Thali", qty: 1, price: 90, prepMin: 6 }],
          groupMembers: null,
          createdAt: Date.now() - 7 * 60000,
        },
        {
          id: "QX-021",
          channel: "Digital",
          counterId: "C1",
          status: "Preparing",
          items: [{ id: "m2", name: "Veg Maggie Bowl", qty: 2, price: 45, prepMin: 4 }],
          groupMembers: ["Riya", "Kabir"],
          createdAt: Date.now() - 6 * 60000,
        },
        {
          id: "PHY-102",
          channel: "Physical",
          counterId: "C1",
          status: "Queued",
          items: [{ id: "m7", name: "Grilled Veg Sandwich", qty: 1, price: 55, prepMin: 4 }],
          groupMembers: null,
          createdAt: Date.now() - 4 * 60000,
        },
        {
          id: "QX-022",
          channel: "Digital",
          counterId: "C2",
          status: "Queued",
          items: [{ id: "m3", name: "Paneer Tikka Roll", qty: 1, price: 75, prepMin: 5 }],
          groupMembers: null,
          createdAt: Date.now() - 3 * 60000,
        },
        {
          id: "QX-023",
          channel: "Digital",
          counterId: "C1",
          status: "Queued",
          items: [{ id: "m1", name: "Samosa Plate (2 pcs)", qty: 1, price: 30, prepMin: 2 }],
          groupMembers: null,
          createdAt: Date.now() - 2 * 60000,
        },
        {
          id: "QX-024",
          channel: "Digital",
          counterId: "C1",
          status: "Preparing",
          items: [
            { id: "m2", name: "Veg Maggie Bowl", qty: 1, price: 45, prepMin: 4 },
            { id: "m5", name: "Masala Chai", qty: 1, price: 15, prepMin: 1 },
          ],
          groupMembers: null,
          createdAt: Date.now() - 1 * 60000,
        },
        {
          id: "QX-025",
          channel: "Digital",
          counterId: "C3",
          status: "Queued",
          items: [{ id: "m6", name: "Cold Coffee", qty: 1, price: 50, prepMin: 3 }],
          groupMembers: null,
          createdAt: Date.now() - 30000,
        },
      ],
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.orders) || !Array.isArray(parsed.menu)) {
        return createInitialState();
      }
      return parsed;
    } catch (_err) {
      return createInitialState();
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Ignore storage quota errors in restricted environments
    }
  }

  /* ---------- Queue Intelligence Helpers ---------- */

  function isActiveOrder(order) {
    return order.status === "Queued" || order.status === "Preparing";
  }

  function getCounterStats() {
    return COUNTERS.map((counter) => {
      const activeOrders = state.orders.filter(
        (o) => o.counterId === counter.id && isActiveOrder(o)
      );
      const loadMinutes = activeOrders.reduce((sum, ord) => {
        const orderBase = ord.items.reduce((s, item) => s + item.prepMin * Math.min(item.qty, 2), 0);
        return sum + orderBase * counter.speedFactor;
      }, 0);
      return {
        ...counter,
        activeCount: activeOrders.length,
        loadMinutes: Math.round(loadMinutes),
      };
    });
  }

  function recommendCounterForItems(items) {
    const stats = getCounterStats();
    const hasMeals = items.some((it) => {
      const menuItem = state.menu.find((m) => m.id === it.id);
      return menuItem && menuItem.category === "Meals";
    });
    const onlyBeveragesOrSnacks = items.every((it) => {
      const menuItem = state.menu.find((m) => m.id === it.id);
      return menuItem && (menuItem.category === "Beverages" || menuItem.category === "Snacks");
    });

    let eligible = stats;
    if (hasMeals) {
      eligible = stats.filter((c) => c.id === "C2" || c.id === "C1");
    } else if (onlyBeveragesOrSnacks && items.length > 0) {
      eligible = stats.filter((c) => c.id === "C1" || c.id === "C3");
    }

    return eligible.slice().sort((a, b) => a.loadMinutes - b.loadMinutes)[0] || stats[0];
  }

  function calculateDynamicWaitRange(order) {
    if (!order) return { ahead: 0, min: 0, max: 0, label: "0 min" };
    if (order.status === "Ready" || order.status === "Collected") {
      return { ahead: 0, min: 0, max: 0, label: "Ready Now" };
    }

    const activeAhead = state.orders.filter(
      (o) =>
        o.id !== order.id &&
        isActiveOrder(o) &&
        o.createdAt <= order.createdAt &&
        o.counterId === order.counterId
    );

    const counter = COUNTERS.find((c) => c.id === order.counterId) || COUNTERS[0];
    const itemPrep = order.items.reduce((sum, i) => Math.max(sum, i.prepMin), 2);
    const backlogWeight = activeAhead.length * 2.1 * counter.speedFactor;
    const prepBonus = order.status === "Preparing" ? -1.5 : 0;

    const rawCenter = Math.max(2, Math.round(itemPrep + backlogWeight + prepBonus));
    const min = Math.max(1, rawCenter - 1);
    const max = rawCenter + 2;

    return {
      ahead: activeAhead.length,
      min,
      max,
      label: `${min}–${max} min`,
    };
  }

  function getOrderTotal(order) {
    return order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ---------- Toast Helper ---------- */
  let toastTimeout = null;
  function showToast(message, variant) {
    const area = document.getElementById("wsToastArea");
    if (!area) return;
    area.innerHTML = `<div class="ws-toast ${variant === "warn" ? "warn" : ""}">
      <span>${escapeHtml(message)}</span>
      <button type="button" class="qty-btn" aria-label="Dismiss">&times;</button>
    </div>`;
    const btn = area.querySelector("button");
    if (btn) btn.addEventListener("click", () => (area.innerHTML = ""));
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      area.innerHTML = "";
    }, 4800);
  }

  /* ---------- Renderers ---------- */

  function renderHeroCard() {
    const tracked =
      state.orders.find((o) => o.id === state.trackedTokenId) ||
      state.orders.find(isActiveOrder) ||
      state.orders[0];

    if (!tracked) return;

    const counter = COUNTERS.find((c) => c.id === tracked.counterId) || COUNTERS[0];
    const wait = calculateDynamicWaitRange(tracked);

    document.getElementById("heroTokenCode").textContent = tracked.id;
    document.getElementById("heroCounterChip").textContent = counter.name;
    document.getElementById("heroOrdersAhead").textContent = String(wait.ahead);
    document.getElementById("heroWaitRange").textContent = wait.label;

    const statusBadge = document.getElementById("heroStatusBadge");
    statusBadge.textContent = tracked.status;
    statusBadge.className = `status-pill ${tracked.status.toLowerCase()}`;

    const hintMap = {
      Queued: "In centralized queue. Staff will start preparing shortly.",
      Preparing: "Your order is being prepared. You’ll be alerted when ready.",
      Ready: "Ready for pickup! Collect at the counter without waiting in line.",
      Collected: "Order collected. Enjoy your meal!",
    };
    document.getElementById("heroStatusHint").textContent = hintMap[tracked.status] || "";

    const progressMap = { Queued: "25%", Preparing: "62%", Ready: "100%", Collected: "100%" };
    document.getElementById("heroProgressFill").style.width = progressMap[tracked.status] || "40%";
  }

  function renderStudentPortal() {
    // Category chips
    document.querySelectorAll("#menuCategoryFilters .filter-chip").forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.cat === state.selectedCategory);
    });

    // Recommended counter banner
    const bestCounter = recommendCounterForItems(state.cart);
    const allStats = getCounterStats();
    const busiest = allStats.slice().sort((a, b) => b.activeCount - a.activeCount)[0];
    document.getElementById("recommendedCounterText").textContent =
      `Routing to ${bestCounter.name} (${bestCounter.activeCount} active orders) instead of ${busiest.name} (${busiest.activeCount} active).`;

    // Menu cards
    const filteredMenu = state.menu.filter(
      (m) => state.selectedCategory === "All" || m.category === state.selectedCategory
    );
    const menuGrid = document.getElementById("studentMenuGrid");
    menuGrid.innerHTML = filteredMenu
      .map((item) => {
        const isOut = item.stock <= 0;
        const stockClass = isOut ? "out" : item.stock <= 6 ? "low" : "";
        const stockText = isOut ? "Sold Out (Auto-86)" : `${item.stock} left`;
        return `
          <div class="menu-item-card ${isOut ? "sold-out" : ""}">
            <div class="menu-item-top">
              <div>
                <div class="menu-item-title">${escapeHtml(item.name)}</div>
                <div class="menu-item-meta">${escapeHtml(item.category)} · ~${item.prepMin} min prep</div>
              </div>
              <div class="menu-price mono">₹${item.price}</div>
            </div>
            <div class="menu-item-bottom">
              <span class="stock-pill ${stockClass}">${stockText}</span>
              <button
                type="button"
                class="btn btn-sm ${isOut ? "btn-ghost" : "btn-secondary"}"
                data-add-item="${item.id}"
                ${isOut ? "disabled" : ""}
              >
                ${isOut ? "Unavailable" : "+ Add"}
              </button>
            </div>
          </div>
        `;
      })
      .join("");

    // Cart
    const cartContainer = document.getElementById("cartItemsList");
    const cartSummary = document.getElementById("cartSummary");

    if (state.cart.length === 0) {
      cartContainer.innerHTML = `<div class="empty-cart">Select items from the menu to generate a live QueueX token.</div>`;
      cartSummary.hidden = true;
    } else {
      cartContainer.innerHTML = state.cart
        .map((c) => {
          const item = state.menu.find((m) => m.id === c.id);
          if (!item) return "";
          return `
            <div class="cart-row">
              <div>
                <strong>${escapeHtml(item.name)}</strong>
                <div class="menu-item-meta">₹${item.price * c.qty}</div>
              </div>
              <div class="qty-controls">
                <button type="button" class="qty-btn" data-cart-dec="${item.id}">-</button>
                <span class="mono">${c.qty}</span>
                <button type="button" class="qty-btn" data-cart-inc="${item.id}">+</button>
              </div>
            </div>
          `;
        })
        .join("");

      const total = state.cart.reduce((s, c) => {
        const m = state.menu.find((x) => x.id === c.id);
        return s + (m ? m.price * c.qty : 0);
      }, 0);

      const estBase = state.cart.reduce((max, c) => {
        const m = state.menu.find((x) => x.id === c.id);
        return Math.max(max, m ? m.prepMin : 2);
      }, 2);
      const estCenter = Math.max(2, Math.round(estBase + bestCounter.activeCount * 1.8));

      document.getElementById("cartCounterLabel").textContent = bestCounter.name;
      document.getElementById("cartEstWait").textContent = `${Math.max(1, estCenter - 1)}–${estCenter + 2} min`;
      document.getElementById("cartTotalAmount").textContent = `₹${total}`;

      const isGroup = document.getElementById("groupOrderToggle").checked;
      const splitEl = document.getElementById("splitBillPreview");
      if (isGroup) {
        const members = document
          .getElementById("groupMembersInput")
          .value.split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        const count = Math.max(1, members.length);
        const perPerson = Math.ceil(total / count);
        splitEl.hidden = false;
        splitEl.innerHTML = `<strong>Group Batching:</strong> Combined into 1 kitchen ticket · ~<strong>₹${perPerson}</strong> per person (${count} friends)`;
      } else {
        splitEl.hidden = true;
      }

      cartSummary.hidden = false;
    }

    // Tracked token dropdown & live tracker card
    const select = document.getElementById("trackedTokenSelect");
    const sortedOrders = state.orders.slice().sort((a, b) => b.createdAt - a.createdAt);
    select.innerHTML = sortedOrders
      .map(
        (o) =>
          `<option value="${o.id}" ${o.id === state.trackedTokenId ? "selected" : ""}>${o.id} (${o.status})</option>`
      )
      .join("");

    const tracked =
      state.orders.find((o) => o.id === state.trackedTokenId) || sortedOrders[0];
    const trackerBody = document.getElementById("activeTrackerBody");

    if (!tracked) {
      trackerBody.innerHTML = `<p class="small-muted">No orders in queue yet.</p>`;
      return;
    }

    const wait = calculateDynamicWaitRange(tracked);
    const counter = COUNTERS.find((c) => c.id === tracked.counterId) || COUNTERS[0];
    const steps = ["Queued", "Preparing", "Ready", "Collected"];
    const idx = steps.indexOf(tracked.status);

    trackerBody.innerHTML = `
      <div class="tracker-hero">
        <div>
          <div class="token-label">TRACKING TOKEN (${tracked.channel.toUpperCase()})</div>
          <div class="mono" style="font-size:1.45rem;font-weight:700;">${escapeHtml(tracked.id)}</div>
        </div>
        <span class="status-pill ${tracked.status.toLowerCase()}">${tracked.status}</span>
      </div>
      <div class="tracker-metrics">
        <div class="tracker-metric">
          <strong class="mono">${wait.ahead}</strong>
          <span>Orders ahead</span>
        </div>
        <div class="tracker-metric">
          <strong class="mono text-indigo">${wait.label}</strong>
          <span>Estimated wait</span>
        </div>
      </div>
      <div class="small-muted" style="margin-bottom:0.45rem;">
        <strong>${escapeHtml(counter.name)}</strong> · ${tracked.items.map((i) => `${i.qty}× ${escapeHtml(i.name)}`).join(", ")}
        ${tracked.groupMembers ? `<br/><em>Group: ${escapeHtml(tracked.groupMembers.join(", "))}</em>` : ""}
      </div>
      <div class="stepper">
        ${steps
          .map((st, i) => {
            const cls = i < idx ? "done" : i === idx ? "current" : "";
            return `<div class="step-item ${cls}">${st}</div>`;
          })
          .join("")}
      </div>
    `;
  }

  function renderStaffDashboard() {
    const activeCount = state.orders.filter(isActiveOrder).length;
    document.getElementById("staffPendingBadge").textContent = String(activeCount);

    // LCD Display strip
    const readyTokens = state.orders.filter((o) => o.status === "Ready").map((o) => o.id);
    const prepTokens = state.orders.filter((o) => o.status === "Preparing").map((o) => o.id);
    document.getElementById("lcdReadyTokens").textContent = readyTokens.length ? readyTokens.join("  ·  ") : "None";
    document.getElementById("lcdPrepTokens").textContent = prepTokens.length ? prepTokens.join("  ·  ") : "None";

    // Counter workload bars
    const counterStats = getCounterStats();
    const maxLoad = Math.max(12, ...counterStats.map((c) => c.loadMinutes));
    document.getElementById("staffCounterBars").innerHTML = counterStats
      .map((c) => {
        const pct = Math.min(100, Math.round((c.loadMinutes / maxLoad) * 100));
        const barClass = c.activeCount >= 4 ? "busy" : c.activeCount <= 1 ? "fast" : "";
        return `
          <div class="counter-bar-row">
            <div class="counter-bar-meta">
              <strong>${escapeHtml(c.name)}</strong>
              <span class="mono">${c.activeCount} active (~${c.loadMinutes}m load)</span>
            </div>
            <div class="bar-track">
              <div class="bar-fill ${barClass}" style="width:${Math.max(8, pct)}%"></div>
            </div>
          </div>
        `;
      })
      .join("");

    // Hybrid Physical Token item dropdown
    const physSelect = document.getElementById("physicalItemSelect");
    const availableMenu = state.menu.filter((m) => m.stock > 0);
    physSelect.innerHTML = availableMenu.length
      ? availableMenu.map((m) => `<option value="${m.id}">${escapeHtml(m.name)} (₹${m.price})</option>`).join("")
      : `<option value="">All items sold out</option>`;
    document.getElementById("issuePhysicalBtn").disabled = availableMenu.length === 0;

    // Order status filters
    document.querySelectorAll("#staffOrderFilters .filter-chip").forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.status === state.staffStatusFilter);
    });

    const filteredOrders = state.orders
      .filter((o) => {
        if (state.staffStatusFilter === "Active") {
          return o.status === "Queued" || o.status === "Preparing" || o.status === "Ready";
        }
        return o.status === state.staffStatusFilter;
      })
      .sort((a, b) => a.createdAt - b.createdAt);

    const grid = document.getElementById("staffOrdersGrid");
    if (filteredOrders.length === 0) {
      grid.innerHTML = `<div class="empty-cart" style="grid-column:1/-1;">No orders in "${escapeHtml(state.staffStatusFilter)}" filter.</div>`;
    } else {
      grid.innerHTML = filteredOrders
        .map((ord) => {
          const counter = COUNTERS.find((c) => c.id === ord.counterId) || COUNTERS[0];
          const nextAction =
            ord.status === "Queued"
              ? { label: "Start Preparing", next: "Preparing", cls: "btn-indigo" }
              : ord.status === "Preparing"
              ? { label: "Mark Ready & Notify", next: "Ready", cls: "btn-emerald" }
              : ord.status === "Ready"
              ? { label: "Mark Collected", next: "Collected", cls: "btn-secondary" }
              : null;

          return `
            <div class="kds-order-card ${ord.status === "Ready" ? "ready-card" : ""}">
              <div class="kds-card-top">
                <span class="kds-token mono">${escapeHtml(ord.id)}</span>
                <span class="channel-pill ${ord.channel === "Physical" ? "physical" : ""}">
                  ${ord.channel === "Physical" ? "Physical Kiosk" : "QR Digital"}
                </span>
              </div>
              <div class="kds-items">
                ${ord.items.map((i) => `<div><strong>${i.qty}×</strong> ${escapeHtml(i.name)}</div>`).join("")}
                ${ord.groupMembers ? `<div class="kds-meta">Group: ${escapeHtml(ord.groupMembers.join(", "))}</div>` : ""}
              </div>
              <div class="kds-meta">
                ${escapeHtml(counter.name)} · Status: <strong>${ord.status}</strong> · ₹${getOrderTotal(ord)}
              </div>
              ${
                nextAction
                  ? `<div class="kds-actions">
                      <button type="button" class="btn btn-sm btn-full ${nextAction.cls}" data-advance-order="${ord.id}" data-next-status="${nextAction.next}">
                        ${nextAction.label}
                      </button>
                    </div>`
                  : ""
              }
            </div>
          `;
        })
        .join("");
    }

    // Stock list
    document.getElementById("staffStockList").innerHTML = state.menu
      .map(
        (m) => `
        <div class="stock-row">
          <div>
            <strong>${escapeHtml(m.name)}</strong>
            <div class="kds-meta">${m.stock === 0 ? "Marked Unavailable" : `${m.stock} portions left`}</div>
          </div>
          <div class="stock-controls">
            <button type="button" class="qty-btn" data-stock-dec="${m.id}" title="Decrease stock">-</button>
            <span class="mono" style="min-width:24px;text-align:center;">${m.stock}</span>
            <button type="button" class="qty-btn" data-stock-inc="${m.id}" title="Restock +5">+</button>
          </div>
        </div>
      `
      )
      .join("");
  }

  function renderIntelligencePanel() {
    const slotsEl = document.getElementById("timetableSlots");
    slotsEl.innerHTML = TIMETABLE_SLOTS.map(
      (slot) => `
      <button type="button" class="slot-btn ${slot.id === state.selectedTimetableId ? "active" : ""}" data-slot-id="${slot.id}">
        <div>
          <strong>${slot.time} — ${escapeHtml(slot.title)}</strong>
          <small>${escapeHtml(slot.departments)}</small>
        </div>
        <span class="badge-subtle indigo mono">~${slot.expectedOrders} orders</span>
      </button>
    `
    ).join("");

    const selected =
      TIMETABLE_SLOTS.find((s) => s.id === state.selectedTimetableId) || TIMETABLE_SLOTS[1];

    document.getElementById("prepAlertBox").innerHTML = `
      <strong>Staff Prep Alert (${selected.time}):</strong><br/>
      Pre-batch recommended: <strong>${escapeHtml(selected.alertItem)}</strong>.<br/>
      <span style="display:inline-block;margin-top:0.35rem;">${escapeHtml(selected.note)}</span>
    `;

    const maxOrders = 150;
    document.getElementById("demandForecastChart").innerHTML = `
      <div class="forecast-bars">
        ${HOURLY_FORECAST.map((bar) => {
          const h = Math.round((bar.orders / maxOrders) * 100);
          return `
            <div class="f-bar-col">
              <span class="f-bar-val mono">${bar.orders}</span>
              <div class="f-bar ${bar.peak ? "peak" : ""}" style="height:${h}%"></div>
              <span class="f-bar-label">${bar.hour}</span>
            </div>
          `;
        }).join("")}
      </div>
    `;
  }

  function renderAdminPanel() {
    const totalOrders = state.orders.length;
    const digitalCount = state.orders.filter((o) => o.channel === "Digital").length;
    const physicalCount = totalOrders - digitalCount;
    const completedCount = state.orders.filter((o) => o.status === "Ready" || o.status === "Collected").length;
    const activeWaits = state.orders
      .filter(isActiveOrder)
      .map((o) => {
        const r = calculateDynamicWaitRange(o);
        return (r.min + r.max) / 2;
      });
    const avgLiveWait = activeWaits.length
      ? (activeWaits.reduce((a, b) => a + b, 0) / activeWaits.length).toFixed(1)
      : "0.0";

    const counterStats = getCounterStats();
    const balanceSpread =
      Math.max(...counterStats.map((c) => c.activeCount)) -
      Math.min(...counterStats.map((c) => c.activeCount));

    document.getElementById("adminKpiGrid").innerHTML = `
      <div class="kpi-card">
        <div class="kpi-title">Live Avg Estimated Wait</div>
        <div class="kpi-value mono">${avgLiveWait} min</div>
        <div class="kpi-sub">Dynamic range active</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-title">Hybrid Queue Adoption</div>
        <div class="kpi-value mono">${digitalCount} / ${physicalCount}</div>
        <div class="kpi-sub">Digital QR vs. Physical Kiosk</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-title">Counter Load Spread</div>
        <div class="kpi-value mono">±${balanceSpread} orders</div>
        <div class="kpi-sub">Smart routing across 3 counters</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-title">Orders Ready / Completed</div>
        <div class="kpi-value mono">${completedCount} / ${totalOrders}</div>
        <div class="kpi-sub">Real-time kitchen throughput</div>
      </div>
    `;

    document.getElementById("pilotWaitChart").innerHTML = `
      <div>
        <div class="pilot-row-head">
          <span>Traditional Canteen Queue (Illustrative Baseline)</span>
          <span class="mono">14.5 min avg</span>
        </div>
        <div class="bar-track" style="height:14px;">
          <div class="bar-fill busy" style="width:90%;"></div>
        </div>
      </div>
      <div>
        <div class="pilot-row-head">
          <span>QueueX Target (Timetable Prep + Counter Balancing)</span>
          <span class="mono" style="color:var(--emerald);">6.8 min avg (-53%)</span>
        </div>
        <div class="bar-track" style="height:14px;">
          <div class="bar-fill fast" style="width:42%;"></div>
        </div>
      </div>
      <p class="small-muted" style="margin:0;">
        Metrics tracked in a campus pilot: waiting time saved, physical congestion, ETA accuracy,
        order completion rate, counter utilization, and leftover food wastage.
      </p>
    `;

    const topItems = state.menu.slice(0, 5);
    document.getElementById("wasteInsightsTable").innerHTML = `
      <table class="waste-table">
        <thead>
          <tr>
            <th>Item</th>
            <th>Sold</th>
            <th>Left</th>
            <th>Next-Day Prep Advice</th>
          </tr>
        </thead>
        <tbody>
          ${topItems
            .map((m) => {
              const status =
                m.stock === 0
                  ? "Increase batch +10%"
                  : m.stock > 25
                  ? "Reduce batch -10%"
                  : "Optimal batch size";
              return `
                <tr>
                  <td><strong>${escapeHtml(m.name)}</strong></td>
                  <td class="mono">${m.soldToday}</td>
                  <td class="mono">${m.stock}</td>
                  <td>${status}</td>
                </tr>
              `;
            })
            .join("")}
        </tbody>
      </table>
    `;
  }

  function renderAll() {
    renderHeroCard();
    renderStudentPortal();
    renderStaffDashboard();
    renderIntelligencePanel();
    renderAdminPanel();
  }

  /* ---------- Actions ---------- */

  function switchTab(tabName) {
    state.activeTab = tabName;
    document.querySelectorAll(".ws-tab").forEach((btn) => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".ws-panel").forEach((panel) => {
      const active = panel.id === `panel-${tabName}`;
      panel.classList.toggle("active", active);
      panel.hidden = !active;
    });
    saveState();
  }

  function addToCart(itemId) {
    const item = state.menu.find((m) => m.id === itemId);
    if (!item || item.stock <= 0) return;

    const existing = state.cart.find((c) => c.id === itemId);
    if (existing) {
      if (existing.qty >= item.stock) {
        showToast(`Only ${item.stock} portions of ${item.name} remaining.`, "warn");
        return;
      }
      existing.qty += 1;
    } else {
      state.cart.push({ id: itemId, qty: 1 });
    }
    saveState();
    renderAll();
  }

  function updateCartQty(itemId, delta) {
    const idx = state.cart.findIndex((c) => c.id === itemId);
    if (idx === -1) return;
    const item = state.menu.find((m) => m.id === itemId);
    const nextQty = state.cart[idx].qty + delta;

    if (nextQty <= 0) {
      state.cart.splice(idx, 1);
    } else if (item && nextQty <= item.stock) {
      state.cart[idx].qty = nextQty;
    }
    saveState();
    renderAll();
  }

  function placeDigitalOrder() {
    if (state.cart.length === 0) return;

    const orderItems = [];
    for (const cartLine of state.cart) {
      const menuItem = state.menu.find((m) => m.id === cartLine.id);
      if (!menuItem || menuItem.stock < cartLine.qty) {
        showToast(`Insufficient stock for ${menuItem ? menuItem.name : "selected item"}.`, "warn");
        return;
      }
      orderItems.push({
        id: menuItem.id,
        name: menuItem.name,
        qty: cartLine.qty,
        price: menuItem.price,
        prepMin: menuItem.prepMin,
      });
    }

    // Deduct stock & update soldToday
    orderItems.forEach((oi) => {
      const m = state.menu.find((x) => x.id === oi.id);
      m.stock -= oi.qty;
      m.soldToday += oi.qty;
    });

    const bestCounter = recommendCounterForItems(state.cart);
    const tokenId = `QX-${String(state.nextDigitalSeq).padStart(3, "0")}`;
    state.nextDigitalSeq += 1;

    const isGroup = document.getElementById("groupOrderToggle").checked;
    const groupMembers = isGroup
      ? document
          .getElementById("groupMembersInput")
          .value.split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : null;

    state.orders.push({
      id: tokenId,
      channel: "Digital",
      counterId: bestCounter.id,
      status: "Queued",
      items: orderItems,
      groupMembers: groupMembers && groupMembers.length > 0 ? groupMembers : null,
      createdAt: Date.now(),
    });

    state.cart = [];
    state.trackedTokenId = tokenId;
    saveState();
    renderAll();
    showToast(`Token ${tokenId} generated! Assigned to ${bestCounter.name}.`);
  }

  function issuePhysicalToken() {
    const itemId = document.getElementById("physicalItemSelect").value;
    const menuItem = state.menu.find((m) => m.id === itemId);
    if (!menuItem || menuItem.stock <= 0) return;

    menuItem.stock -= 1;
    menuItem.soldToday += 1;

    const bestCounter = recommendCounterForItems([{ id: menuItem.id, qty: 1 }]);
    const tokenId = `PHY-${state.nextPhysicalSeq}`;
    state.nextPhysicalSeq += 1;

    state.orders.push({
      id: tokenId,
      channel: "Physical",
      counterId: bestCounter.id,
      status: "Queued",
      items: [
        {
          id: menuItem.id,
          name: menuItem.name,
          qty: 1,
          price: menuItem.price,
          prepMin: menuItem.prepMin,
        },
      ],
      groupMembers: null,
      createdAt: Date.now(),
    });

    saveState();
    renderAll();
    showToast(`Physical token ${tokenId} issued for ${menuItem.name} at ${bestCounter.name}.`);
  }

  function advanceOrderStatus(orderId, nextStatus) {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return;
    order.status = nextStatus;
    saveState();
    renderAll();

    if (nextStatus === "Ready") {
      showToast(`Alert sent: Token ${order.id} is READY for pickup!`);
    }
  }

  function adjustStock(itemId, delta) {
    const item = state.menu.find((m) => m.id === itemId);
    if (!item) return;
    item.stock = Math.max(0, item.stock + delta);
    saveState();
    renderAll();
  }

  function simulateLunchRush() {
    const candidates = state.menu.filter((m) => m.stock >= 2);
    if (candidates.length === 0) {
      showToast("Inventory too low to simulate rush — restock or reset demo!", "warn");
      return;
    }

    let created = 0;
    for (let i = 0; i < 3; i += 1) {
      const pick = candidates[i % candidates.length];
      if (pick.stock <= 0) continue;
      pick.stock -= 1;
      pick.soldToday += 1;
      const counter = recommendCounterForItems([{ id: pick.id, qty: 1 }]);
      const tokenId = `QX-${String(state.nextDigitalSeq).padStart(3, "0")}`;
      state.nextDigitalSeq += 1;

      state.orders.push({
        id: tokenId,
        channel: "Digital",
        counterId: counter.id,
        status: "Queued",
        items: [{ id: pick.id, name: pick.name, qty: 1, price: pick.price, prepMin: pick.prepMin }],
        groupMembers: null,
        createdAt: Date.now() + i,
      });
      created += 1;
    }

    saveState();
    renderAll();
    showToast(`Simulated lunch surge: +${created} orders auto-balanced across counters.`);
  }

  function resetDemoData() {
    state = createInitialState();
    saveState();
    renderAll();
    switchTab("student");
    showToast("Demo data reset to fresh college lunch state.");
  }

  /* ---------- Event Wiring ---------- */

  function bindEvents() {
    // Mobile nav toggle
    const mobileBtn = document.getElementById("mobileMenuBtn");
    const mobileNav = document.getElementById("mobileNav");
    if (mobileBtn && mobileNav) {
      mobileBtn.addEventListener("click", () => {
        const open = mobileNav.hidden;
        mobileNav.hidden = !open;
        mobileBtn.setAttribute("aria-expanded", String(open));
      });
      mobileNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          mobileNav.hidden = true;
          mobileBtn.setAttribute("aria-expanded", "false");
        });
      });
    }

    // Workspace tabs
    document.querySelectorAll(".ws-tab").forEach((tab) => {
      tab.addEventListener("click", () => switchTab(tab.dataset.tab));
    });

    // Global demo controls
    document.getElementById("simulateRushBtn").addEventListener("click", simulateLunchRush);
    document.getElementById("resetDemoBtn").addEventListener("click", resetDemoData);

    // Menu category filters
    document.getElementById("menuCategoryFilters").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cat]");
      if (!btn) return;
      state.selectedCategory = btn.dataset.cat;
      saveState();
      renderStudentPortal();
    });

    // Menu add-to-cart (delegated)
    document.getElementById("studentMenuGrid").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-add-item]");
      if (!btn) return;
      addToCart(btn.dataset.addItem);
    });

    // Cart qty controls (delegated)
    document.getElementById("cartItemsList").addEventListener("click", (e) => {
      const inc = e.target.closest("[data-cart-inc]");
      const dec = e.target.closest("[data-cart-dec]");
      if (inc) updateCartQty(inc.dataset.cartInc, 1);
      if (dec) updateCartQty(dec.dataset.cartDec, -1);
    });

    // Group ordering toggle
    const groupToggle = document.getElementById("groupOrderToggle");
    const groupBox = document.getElementById("groupOrderBox");
    groupToggle.addEventListener("change", () => {
      groupBox.hidden = !groupToggle.checked;
      renderStudentPortal();
    });
    document.getElementById("groupMembersInput").addEventListener("input", renderStudentPortal);

    // Place order
    document.getElementById("placeOrderBtn").addEventListener("click", placeDigitalOrder);

    // Tracked token switcher
    document.getElementById("trackedTokenSelect").addEventListener("change", (e) => {
      state.trackedTokenId = e.target.value;
      saveState();
      renderHeroCard();
      renderStudentPortal();
    });

    // Staff: Issue physical token
    document.getElementById("issuePhysicalBtn").addEventListener("click", issuePhysicalToken);

    // Staff: Order status filters
    document.getElementById("staffOrderFilters").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-status]");
      if (!btn) return;
      state.staffStatusFilter = btn.dataset.status;
      saveState();
      renderStaffDashboard();
    });

    // Staff: Advance order status (delegated)
    document.getElementById("staffOrdersGrid").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-advance-order]");
      if (!btn) return;
      advanceOrderStatus(btn.dataset.advanceOrder, btn.dataset.nextStatus);
    });

    // Staff: Stock +/- (delegated)
    document.getElementById("staffStockList").addEventListener("click", (e) => {
      const dec = e.target.closest("[data-stock-dec]");
      const inc = e.target.closest("[data-stock-inc]");
      if (dec) adjustStock(dec.dataset.stockDec, -1);
      if (inc) adjustStock(inc.dataset.stockInc, 5);
    });

    // Intelligence: Timetable slot selection
    document.getElementById("timetableSlots").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-slot-id]");
      if (!btn) return;
      state.selectedTimetableId = btn.dataset.slotId;
      saveState();
      renderIntelligencePanel();
    });
  }

  /* ---------- Init ---------- */
  bindEvents();
  renderAll();
  if (state.activeTab && state.activeTab !== "student") {
    switchTab(state.activeTab);
  }
})();
