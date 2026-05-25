// Core CRM Client Logic

// Initial mock data definitions if localStorage is empty
const PRESET_USERS = [
  { id: 1, email: "admin@aerocrm.com", password: "admin123", role: "Admin", name: "Sarah Connor" },
  { id: 2, email: "manager@aerocrm.com", password: "manager123", role: "Manager", name: "David Miller" },
  { id: 3, email: "agent@aerocrm.com", password: "agent123", role: "Agent", name: "Alex Mercer" }
];

const PRESET_CONTACTS = [
  { id: 1, first_name: "Tony", last_name: "Stark", email: "tony@stark.com", phone: "+1 (555) 123-4567", company: "Stark Industries", owner_id: 1, created_at: "2026-05-10T10:00:00.000Z" },
  { id: 2, first_name: "Bruce", last_name: "Wayne", email: "bruce@wayne.com", phone: "+1 (555) 987-6543", company: "Wayne Enterprises", owner_id: 2, created_at: "2026-05-12T14:30:00.000Z" },
  { id: 3, first_name: "Peter", last_name: "Parker", email: "peter@dailybugle.com", phone: "+1 (555) 456-7890", company: "Daily Bugle", owner_id: 3, created_at: "2026-05-15T09:15:00.000Z" },
  { id: 4, first_name: "Selina", last_name: "Kyle", email: "selina@gotham.org", phone: "+1 (555) 789-0123", company: "Kyle Antiquities", owner_id: 1, created_at: "2026-05-18T16:45:00.000Z" },
  { id: 5, first_name: "Clark", last_name: "Kent", email: "clark@dailyplanet.com", phone: "+1 (555) 321-7654", company: "Daily Planet", owner_id: 2, created_at: "2026-05-22T11:20:00.000Z" }
];

const PRESET_PAYMENTS = [
  { id: 1, user_id: 1, amount: 2500.00, status: "succeeded", stripe_payment_intent_id: "pi_3M2x5eLkdIwHu7ix1gA1", created_at: "2026-05-10T11:00:00.000Z" },
  { id: 2, user_id: 2, amount: 150.00, status: "succeeded", stripe_payment_intent_id: "pi_3M2x6fLkdIwHu7ix2hB2", created_at: "2026-05-13T15:00:00.000Z" },
  { id: 3, user_id: 3, amount: 99.00, status: "succeeded", stripe_payment_intent_id: "pi_3M2x7gLkdIwHu7ix3iC3", created_at: "2026-05-16T10:00:00.000Z" },
  { id: 4, user_id: 1, amount: 999.00, status: "succeeded", stripe_payment_intent_id: "pi_3M2x8hLkdIwHu7ix4jD4", created_at: "2026-05-20T17:00:00.000Z" }
];

// Initialize localStorage with presets if missing
if (!localStorage.getItem("crm_users")) localStorage.setItem("crm_users", JSON.stringify(PRESET_USERS));
if (!localStorage.getItem("crm_contacts")) localStorage.setItem("crm_contacts", JSON.stringify(PRESET_CONTACTS));
if (!localStorage.getItem("crm_payments")) localStorage.setItem("crm_payments", JSON.stringify(PRESET_PAYMENTS));

// Get data from localStorage
const getUsers = () => JSON.parse(localStorage.getItem("crm_users"));
const getContacts = () => JSON.parse(localStorage.getItem("crm_contacts"));
const getPayments = () => JSON.parse(localStorage.getItem("crm_payments"));

const saveContacts = (contacts) => localStorage.setItem("crm_contacts", JSON.stringify(contacts));
const savePayments = (payments) => localStorage.setItem("crm_payments", JSON.stringify(payments));

// App state
let currentSession = JSON.parse(sessionStorage.getItem("crm_session")) || null;
let currentRoleOverride = localStorage.getItem("crm_role_override") || null; // for simulator
let activeScreen = "dashboard";

// DOM references
const authShell = document.getElementById("auth-shell");
const appShell = document.getElementById("app-shell");
const loginForm = document.getElementById("login-form");
const loginEmailInput = document.getElementById("login-email");
const loginPasswordInput = document.getElementById("login-password");
const loginErrorAlert = document.getElementById("login-error-alert");

// Simulator DOM references
const simulatorBar = document.getElementById("role-simulator");
const btnRoleAdmin = document.getElementById("btn-role-admin");
const btnRoleManager = document.getElementById("btn-role-manager");
const btnRoleAgent = document.getElementById("btn-role-agent");
const simulatorInfo = document.getElementById("role-permissions-info");

// User Display DOM
const userAvatar = document.getElementById("user-avatar");
const userNameDisplay = document.getElementById("user-name-display");
const userRoleDisplay = document.getElementById("user-role-display");
const btnLogout = document.getElementById("btn-logout");

// Screen DOMs
const screens = {
  dashboard: document.getElementById("screen-dashboard"),
  contacts: document.getElementById("screen-contacts"),
  payments: document.getElementById("screen-payments")
};

// Navigation DOMs
const navs = {
  dashboard: document.getElementById("nav-dashboard"),
  contacts: document.getElementById("nav-contacts"),
  payments: document.getElementById("nav-payments")
};

// Dashboard Stats DOMs
const statTotalContacts = document.getElementById("stat-total-contacts");
const statActiveUsers = document.getElementById("stat-active-users");
const statTotalRevenue = document.getElementById("stat-total-revenue");
const recentContactsList = document.getElementById("dashboard-recent-contacts");
const chartRevenueMay = document.getElementById("chart-revenue-may");
const chartTooltipMay = document.getElementById("chart-tooltip-may");

// Contacts Screen DOMs
const contactsTableBody = document.getElementById("contacts-table-body");
const searchContactsInput = document.getElementById("search-contacts");
const btnOpenCreateModal = document.getElementById("btn-open-create-contact-modal");
const contactModal = document.getElementById("contact-modal");
const contactModalTitle = document.getElementById("contact-modal-title");
const contactForm = document.getElementById("contact-form");
const contactIdInput = document.getElementById("contact-id");
const contactFirstNameInput = document.getElementById("contact-first-name");
const contactLastNameInput = document.getElementById("contact-last-name");
const contactEmailInput = document.getElementById("contact-email");
const contactPhoneInput = document.getElementById("contact-phone");
const contactCompanyInput = document.getElementById("contact-company");
const btnCancelModal = document.getElementById("btn-cancel-contact-modal");
const btnCloseModal = document.getElementById("btn-close-contact-modal");
const contactModalBackdrop = document.getElementById("contact-modal-backdrop");

// Payments Screen DOMs
const paymentsTableBody = document.getElementById("payments-table-body");
const paymentGatewayForm = document.getElementById("payment-gateway-form");
const payAmountInput = document.getElementById("pay-amount");

// Toast
const toast = document.getElementById("toast");
const toastMessage = document.getElementById("toast-message");

// Helper: Show Toast
function showToast(message) {
  toastMessage.textContent = message;
  toast.classList.remove("hidden");
  setTimeout(() => {
    toast.classList.add("hidden");
  }, 4000);
}

// Navigation & Screen Switcher
function navigateTo(screenId) {
  activeScreen = screenId;
  
  // Hide all screens
  Object.values(screens).forEach(screen => screen.classList.add("hidden"));
  // Remove active class from all nav items
  Object.values(navs).forEach(nav => nav.classList.remove("active"));
  
  // Show selected screen
  if (screens[screenId]) {
    screens[screenId].classList.remove("hidden");
  }
  // Set active class on nav
  if (navs[screenId]) {
    navs[screenId].classList.add("active");
  }
  
  // Update screen content
  if (screenId === "dashboard") {
    renderDashboard();
  } else if (screenId === "contacts") {
    renderContacts();
  } else if (screenId === "payments") {
    renderPayments();
  }
}

// Set Event Listeners for Nav
Object.keys(navs).forEach(key => {
  navs[key].addEventListener("click", (e) => {
    e.preventDefault();
    navigateTo(key);
  });
});

// Authentication System
loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  
  const email = loginEmailInput.value;
  const password = loginPasswordInput.value;
  
  const users = getUsers();
  const matchedUser = users.find(u => u.email === email && u.password === password);
  
  if (matchedUser) {
    loginErrorAlert.classList.add("hidden");
    currentSession = matchedUser;
    sessionStorage.setItem("crm_session", JSON.stringify(matchedUser));
    
    // Clear overriding role when logging in afresh
    currentRoleOverride = null;
    localStorage.removeItem("crm_role_override");
    
    initAppSession();
    showToast(`Logged in successfully as ${matchedUser.name}!`);
  } else {
    loginErrorAlert.classList.remove("hidden");
  }
});

// Login preset credentials helper
document.querySelectorAll(".preset-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    loginEmailInput.value = btn.dataset.email;
    loginPasswordInput.value = btn.dataset.pass;
  });
});

btnLogout.addEventListener("click", () => {
  currentSession = null;
  sessionStorage.removeItem("crm_session");
  currentRoleOverride = null;
  localStorage.removeItem("crm_role_override");
  
  authShell.classList.remove("hidden");
  appShell.classList.add("hidden");
  simulatorBar.classList.add("hidden");
});

// Application Init & Session logic
function initAppSession() {
  if (!currentSession) {
    authShell.classList.remove("hidden");
    appShell.classList.add("hidden");
    simulatorBar.classList.add("hidden");
    return;
  }
  
  authShell.classList.add("hidden");
  appShell.classList.remove("hidden");
  simulatorBar.classList.remove("hidden");
  
  // Update Profile details
  userAvatar.textContent = currentSession.name.split(" ").map(n => n[0]).join("").toUpperCase();
  userNameDisplay.textContent = currentSession.name;
  
  // Set simulator state based on override or user role
  const activeRole = currentRoleOverride || currentSession.role;
  userRoleDisplay.textContent = activeRole === "Admin" ? "Administrator" : activeRole;
  
  document.querySelectorAll(".role-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.role === activeRole);
  });
  
  updateSimulatorPermissionsText(activeRole);
  
  // Load dashboard initially
  navigateTo("dashboard");
  applyRBAC(activeRole);
}

// Simulator Roles
document.querySelectorAll(".role-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const selectedRole = btn.dataset.role;
    currentRoleOverride = selectedRole;
    localStorage.setItem("crm_role_override", selectedRole);
    
    document.querySelectorAll(".role-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    
    userRoleDisplay.textContent = selectedRole === "Admin" ? "Administrator" : selectedRole;
    updateSimulatorPermissionsText(selectedRole);
    applyRBAC(selectedRole);
    
    // Re-render current active screen under new permissions
    navigateTo(activeScreen);
    showToast(`Permissions simulated for role: ${selectedRole}`);
  });
});

function updateSimulatorPermissionsText(role) {
  if (role === "Admin") {
    simulatorInfo.textContent = "Full access: Read/Write/Delete contacts, view/initiate billing transactions.";
  } else if (role === "Manager") {
    simulatorInfo.textContent = "Manager Access: Create & edit contacts. Cannot delete contacts or access billing/payments.";
  } else if (role === "Agent") {
    simulatorInfo.textContent = "Agent Access: View and add contacts. Edit limit, cannot delete contacts or access billing.";
  }
}

// Role-Based Access Control logic
function applyRBAC(role) {
  const isAgent = role === "Agent";
  const isManager = role === "Manager";
  const isAdmin = role === "Admin";
  
  // Sidebar Payments View constraint
  if (isManager || isAgent) {
    navs.payments.classList.add("hidden");
  } else {
    navs.payments.classList.remove("hidden");
  }
}

// Dashboard Page Renderer
function renderDashboard() {
  const contacts = getContacts();
  const payments = getPayments();
  const activeRole = currentRoleOverride || currentSession.role;
  
  // Update stats counts
  statTotalContacts.textContent = contacts.length;
  statActiveUsers.textContent = getUsers().length;
  
  // Render total revenue sum (restricted to Admin)
  if (activeRole === "Admin") {
    const totalRev = payments.reduce((sum, p) => sum + parseFloat(p.amount), 0);
    statTotalRevenue.textContent = `$${totalRev.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  } else {
    statTotalRevenue.textContent = "RESTRICTED";
  }
  
  // Dynamically update bar chart's latest height based on total revenue
  if (activeRole === "Admin") {
    const totalRev = payments.reduce((sum, p) => sum + parseFloat(p.amount), 0);
    const chartHeightPct = Math.min(100, Math.max(30, (totalRev / 6000) * 100)); // normalized scale
    chartRevenueMay.style.height = `${chartHeightPct}%`;
    chartTooltipMay.textContent = `$${totalRev.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
  } else {
    chartRevenueMay.style.height = `10%`;
    chartTooltipMay.textContent = "N/A";
  }

  // Render recent contacts
  recentContactsList.innerHTML = "";
  // Get 3 latest contacts
  const recent = [...contacts].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 3);
  
  recent.forEach(c => {
    const li = document.createElement("li");
    li.className = "recent-item";
    
    const initials = (c.first_name[0] + c.last_name[0]).toUpperCase();
    
    li.innerHTML = `
      <div class="recent-avatar">${initials}</div>
      <div class="recent-info">
        <div class="recent-name">${c.first_name} ${c.last_name}</div>
        <div class="recent-email">${c.company || "No Company"}</div>
      </div>
      <span class="badge">Created</span>
    `;
    recentContactsList.appendChild(li);
  });
}

// Contacts Database CRUD Logic
function renderContacts() {
  const contacts = getContacts();
  const activeRole = currentRoleOverride || currentSession.role;
  const searchTerm = searchContactsInput.value.toLowerCase().trim();
  
  // Filter contacts
  const filtered = contacts.filter(c => {
    const fullName = `${c.first_name} ${c.last_name}`.toLowerCase();
    const email = c.email.toLowerCase();
    const company = (c.company || "").toLowerCase();
    return fullName.includes(searchTerm) || email.includes(searchTerm) || company.includes(searchTerm);
  });
  
  contactsTableBody.innerHTML = "";
  
  if (filtered.length === 0) {
    contactsTableBody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; color: var(--text-muted); padding: 32px 0;">
          No contacts found matching your query.
        </td>
      </tr>
    `;
    return;
  }
  
  filtered.forEach(c => {
    const tr = document.createElement("tr");
    
    const initials = (c.first_name[0] + c.last_name[0]).toUpperCase();
    const ownerName = PRESET_USERS.find(u => u.id === c.owner_id)?.name || "Unknown";
    
    // RBAC Action checks
    // Agent: Can read, can edit, CANNOT delete.
    // Manager: Can read, can edit, CANNOT delete.
    // Admin: Can do all.
    const canDelete = activeRole === "Admin";
    const deleteButtonDisabled = canDelete ? "" : "disabled";
    
    tr.innerHTML = `
      <td>
        <div class="table-name-wrapper">
          <div class="table-avatar">${initials}</div>
          <span class="table-name">${c.first_name} ${c.last_name}</span>
        </div>
      </td>
      <td>${c.email}</td>
      <td>${c.phone || "—"}</td>
      <td>${c.company || "—"}</td>
      <td><span class="badge">${ownerName}</span></td>
      <td class="actions-header">
        <div class="table-actions">
          <button class="btn-icon edit" title="Edit Contact" data-id="${c.id}">
            <svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
          </button>
          <button class="btn-icon delete" title="Delete Contact" data-id="${c.id}" ${deleteButtonDisabled}>
            <svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
          </button>
        </div>
      </td>
    `;
    contactsTableBody.appendChild(tr);
  });
  
  // Attach Table Action Listeners
  document.querySelectorAll(".btn-icon.edit").forEach(btn => {
    btn.addEventListener("click", () => {
      const contactId = parseInt(btn.dataset.id);
      openContactModal(contactId);
    });
  });
  
  document.querySelectorAll(".btn-icon.delete").forEach(btn => {
    btn.addEventListener("click", () => {
      const contactId = parseInt(btn.dataset.id);
      deleteContact(contactId);
    });
  });
}

// Contacts CRUD helper handlers
searchContactsInput.addEventListener("input", renderContacts);

btnOpenCreateModal.addEventListener("click", () => {
  openContactModal();
});

function openContactModal(contactId = null) {
  contactForm.reset();
  
  if (contactId) {
    contactModalTitle.textContent = "Edit Contact";
    const contacts = getContacts();
    const c = contacts.find(item => item.id === contactId);
    
    if (c) {
      contactIdInput.value = c.id;
      contactFirstNameInput.value = c.first_name;
      contactLastNameInput.value = c.last_name;
      contactEmailInput.value = c.email;
      contactPhoneInput.value = c.phone || "";
      contactCompanyInput.value = c.company || "";
    }
  } else {
    contactModalTitle.textContent = "Add New Contact";
    contactIdInput.value = "";
  }
  
  contactModal.classList.remove("hidden");
}

function closeContactModal() {
  contactModal.classList.add("hidden");
}

[btnCancelModal, btnCloseModal, contactModalBackdrop].forEach(el => {
  el.addEventListener("click", closeContactModal);
});

contactForm.addEventListener("submit", (e) => {
  e.preventDefault();
  
  const idVal = contactIdInput.value;
  const first = contactFirstNameInput.value.trim();
  const last = contactLastNameInput.value.trim();
  const email = contactEmailInput.value.trim();
  const phone = contactPhoneInput.value.trim();
  const company = contactCompanyInput.value.trim();
  
  let contacts = getContacts();
  
  if (idVal) {
    // Edit Mode
    const id = parseInt(idVal);
    contacts = contacts.map(c => {
      if (c.id === id) {
        return { ...c, first_name: first, last_name: last, email, phone, company };
      }
      return c;
    });
    showToast("Contact updated successfully.");
  } else {
    // Create Mode
    const newId = contacts.length > 0 ? Math.max(...contacts.map(c => c.id)) + 1 : 1;
    const newContact = {
      id: newId,
      first_name: first,
      last_name: last,
      email,
      phone,
      company,
      owner_id: currentSession.id,
      created_at: new Date().toISOString()
    };
    contacts.push(newContact);
    showToast("Contact created successfully.");
  }
  
  saveContacts(contacts);
  closeContactModal();
  renderContacts();
});

function deleteContact(id) {
  if (confirm("Are you sure you want to delete this contact?")) {
    let contacts = getContacts();
    contacts = contacts.filter(c => c.id !== id);
    saveContacts(contacts);
    showToast("Contact deleted.");
    renderContacts();
  }
}

// Billing & Payments Ledger Simulation logic
function renderPayments() {
  const payments = getPayments();
  paymentsTableBody.innerHTML = "";
  
  // Sort payments by newest
  const sorted = [...payments].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  
  sorted.forEach(p => {
    const tr = document.createElement("tr");
    const dateStr = new Date(p.created_at).toLocaleString();
    
    tr.innerHTML = `
      <td><span style="font-family: monospace;">${p.stripe_payment_intent_id}</span></td>
      <td><span class="badge">User #${p.user_id}</span></td>
      <td style="color: var(--text-primary); font-weight: 600;">$${parseFloat(p.amount).toFixed(2)}</td>
      <td><span class="badge-payment-success">${p.status}</span></td>
      <td>${dateStr}</td>
    `;
    paymentsTableBody.appendChild(tr);
  });
}

paymentGatewayForm.addEventListener("submit", (e) => {
  e.preventDefault();
  
  const amount = parseFloat(payAmountInput.value);
  if (isNaN(amount) || amount <= 0) {
    alert("Please enter a valid billing amount.");
    return;
  }
  
  // Simulate Stripe API intent processing
  const btnProcess = document.getElementById("btn-process-payment");
  btnProcess.textContent = "Processing via Stripe...";
  btnProcess.disabled = true;
  
  setTimeout(() => {
    const payments = getPayments();
    
    // Generate mock transaction intent
    const randomHex = Math.random().toString(16).substring(2, 6).toUpperCase();
    const newPayment = {
      id: payments.length > 0 ? Math.max(...payments.map(p => p.id)) + 1 : 1,
      user_id: currentSession.id,
      amount: amount,
      status: "succeeded",
      stripe_payment_intent_id: `pi_MOCK${randomHex}`,
      created_at: new Date().toISOString()
    };
    
    payments.push(newPayment);
    savePayments(payments);
    
    btnProcess.textContent = "Charge Customer";
    btnProcess.disabled = false;
    payAmountInput.value = "99.00";
    
    showToast(`Charged $${amount.toFixed(2)} successfully!`);
    renderPayments();
  }, 1200); // 1.2s mock API delay
});

// App Startup Initializer
initAppSession();
