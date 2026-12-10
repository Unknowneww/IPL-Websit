// Storage keys
const STORAGE_KEYS = {
  BOOKINGS: "ipl_ticket_bookings",
  DRAFT: "ipl_booking_draft"
};

// Stand pricing and stand-specific details
const STAND_DETAILS = {
  "General Stand": {
    price: 1000,
    info: "General Stand: Open-air stadium seating with great crowd atmosphere, access to standard food & beverage stalls, and general entry gates."
  },
  "VIP Stand": {
    price: 5000,
    info: "VIP Stand: Premium cushioned seating with prime pitch view, complimentary refreshments, dedicated VIP entry lane, and shaded lounge access."
  }
};

// Regular Expressions for Email and Phone Number
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^\d{10}$/;

// DOM elements
const bookingForm = document.getElementById("bookingForm") || document.querySelector("form");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const matchSelect = document.getElementById("match");
const venueSelect = document.getElementById("venue");
const standSelect = document.getElementById("stand");
const ticketsInput = document.getElementById("tickets");
const formMessage = document.getElementById("formMessage");

// Summary elements
const summaryName = document.getElementById("summary-name");
const summaryMatch = document.getElementById("summary-match");
const summaryVenue = document.getElementById("summary-venue");
const summaryStand = document.getElementById("summary-stand");
const summaryTickets = document.getElementById("summary-tickets");
const summaryPrice = document.getElementById("summary-price");
const summaryTotal = document.getElementById("summary-total");
const standInfoBox = document.getElementById("stand-info");

// "My Ticket Bookings" table body
const bookingsTableBody =
  document.getElementById("bookingsTableBody") ||
  document.querySelector("#bookingsTable tbody") ||
  document.querySelector(".history-table tbody");

function formatCurrency(amount) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

// ---------- Local Storage: Saved Bookings ----------

function getSavedBookings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Failed to read bookings from localStorage:", error);
    return [];
  }
}

function saveBookingRecord(record) {
  const bookings = getSavedBookings();
  bookings.push(record);
  try {
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
    console.log("Saved booking to localStorage:", record);
  } catch (error) {
    console.error("Failed to save booking to localStorage:", error);
  }
  return bookings;
}

function renderBookingsTable() {
  if (!bookingsTableBody) return;
  const bookings = getSavedBookings();
  console.log("Loaded bookings from localStorage:", bookings);

  bookingsTableBody.innerHTML = "";

  if (bookings.length === 0) {
    const emptyRow = document.createElement("tr");
    const emptyCell = document.createElement("td");
    emptyCell.colSpan = 7;
    emptyCell.textContent = "No ticket bookings yet.";
    emptyRow.appendChild(emptyCell);
    bookingsTableBody.appendChild(emptyRow);
    return;
  }

  bookings.forEach((booking) => {
    const row = document.createElement("tr");
    const cells = [
      booking.name,
      booking.match || "-",
      booking.venue || "-",
      booking.stand,
      booking.tickets,
      formatCurrency(booking.totalAmount || 0),
      booking.bookedAt || "-"
    ];

    cells.forEach((value) => {
      const td = document.createElement("td");
      td.textContent = value;
      row.appendChild(td);
    });

    bookingsTableBody.appendChild(row);
  });
}

// ---------- Session Storage: In-Progress Draft ----------

function saveDraftToSession() {
  const draft = {
    name: nameInput ? nameInput.value : "",
    email: emailInput ? emailInput.value : "",
    phone: phoneInput ? phoneInput.value : "",
    match: matchSelect ? matchSelect.value : "",
    venue: venueSelect ? venueSelect.value : "",
    stand: standSelect ? standSelect.value : "",
    tickets: ticketsInput ? ticketsInput.value : ""
  };

  try {
    sessionStorage.setItem(STORAGE_KEYS.DRAFT, JSON.stringify(draft));
  } catch (error) {
    console.error("Failed to save draft to sessionStorage:", error);
  }
}

function restoreDraftFromSession() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEYS.DRAFT);
    if (!raw) return;
    const draft = JSON.parse(raw);
    console.log("Restored in-progress draft from sessionStorage:", draft);

    if (nameInput && draft.name) nameInput.value = draft.name;
    if (emailInput && draft.email) emailInput.value = draft.email;
    if (phoneInput && draft.phone) phoneInput.value = draft.phone;
    if (matchSelect && draft.match) matchSelect.value = draft.match;
    if (venueSelect && draft.venue) venueSelect.value = draft.venue;
    if (standSelect && draft.stand) standSelect.value = draft.stand;
    if (ticketsInput && draft.tickets) ticketsInput.value = draft.tickets;
  } catch (error) {
    console.error("Failed to restore draft from sessionStorage:", error);
  }
}

function clearDraftFromSession() {
  sessionStorage.removeItem(STORAGE_KEYS.DRAFT);
  console.log("Cleared in-progress draft from sessionStorage.");
}

// ---------- Dynamic Booking Summary ----------

function updateBookingSummary() {
  const customerName = nameInput ? nameInput.value.trim() : "";
  const selectedMatch = matchSelect ? matchSelect.value : "";
  const selectedVenue = venueSelect ? venueSelect.value : "";
  const selectedStand = standSelect ? standSelect.value : "";
  const rawTickets = ticketsInput ? Number(ticketsInput.value) : 0;
  const ticketCount = rawTickets > 0 ? Math.floor(rawTickets) : 0;

  const standData = STAND_DETAILS[selectedStand] || null;
  const ticketPrice = standData ? standData.price : 0;
  const totalAmount = ticketPrice * ticketCount;

  if (summaryName) summaryName.textContent = customerName || "-";
  if (summaryMatch) summaryMatch.textContent = selectedMatch || "-";
  if (summaryVenue) summaryVenue.textContent = selectedVenue || "-";
  if (summaryStand) summaryStand.textContent = selectedStand || "-";
  if (summaryTickets) summaryTickets.textContent = ticketCount > 0 ? ticketCount : "-";
  if (summaryPrice) summaryPrice.textContent = ticketPrice > 0 ? formatCurrency(ticketPrice) : "₹0";
  if (summaryTotal) summaryTotal.textContent = totalAmount > 0 ? formatCurrency(totalAmount) : "₹0";

  if (standInfoBox) {
    standInfoBox.textContent = standData
      ? standData.info
      : "Select a stand to view stand-specific perks and seating details.";
  }
}

// ---------- Client-Side Validation ----------

function getErrorElement(field) {
  if (!field) return null;

  const byCamelId = document.getElementById(`${field.id}Error`);
  if (byCamelId) return byCamelId;

  const byKebabId = document.getElementById(`${field.id}-error`);
  if (byKebabId) return byKebabId;

  const next = field.nextElementSibling;
  if (next && next.classList.contains("error")) {
    return next;
  }

  const errorEl = document.createElement("span");
  errorEl.className = "error";
  errorEl.id = `${field.id}Error`;
  field.insertAdjacentElement("afterend", errorEl);
  return errorEl;
}

function showError(field, message) {
  if (!field) return false;
  const errorEl = getErrorElement(field);
  if (errorEl) errorEl.textContent = message;
  field.classList.add("invalid");
  field.classList.remove("valid");
  return false;
}

function clearError(field) {
  if (!field) return true;
  const errorEl = getErrorElement(field);
  if (errorEl) errorEl.textContent = "";
  field.classList.remove("invalid");
  field.classList.add("valid");
  return true;
}

function validateName() {
  if (!nameInput) return true;
  const value = nameInput.value.trim();
  if (!value) return showError(nameInput, "Name is required.");
  if (value.length < 2) return showError(nameInput, "Name must be at least 2 characters.");
  return clearError(nameInput);
}

function validateEmail() {
  if (!emailInput) return true;
  const value = emailInput.value.trim();
  if (!value) return showError(emailInput, "Email address is required.");
  if (!EMAIL_REGEX.test(value)) {
    return showError(emailInput, "Please enter a valid email address (e.g., name@example.com).");
  }
  return clearError(emailInput);
}

function validatePhone() {
  if (!phoneInput) return true;
  const value = phoneInput.value.trim();
  if (!value) return showError(phoneInput, "Phone number is required.");
  if (!PHONE_REGEX.test(value)) {
    return showError(phoneInput, "Please enter a valid 10-digit phone number.");
  }
  return clearError(phoneInput);
}

function validateMatch() {
  if (!matchSelect) return true;
  if (!matchSelect.value) return showError(matchSelect, "Please select a match.");
  return clearError(matchSelect);
}

function validateVenue() {
  if (!venueSelect) return true;
  if (!venueSelect.value) return showError(venueSelect, "Please select a venue.");
  return clearError(venueSelect);
}

function validateStand() {
  if (!standSelect) return true;
  if (!standSelect.value) return showError(standSelect, "Please select a stand.");
  return clearError(standSelect);
}

function validateTickets() {
  if (!ticketsInput) return true;
  const value = ticketsInput.value.trim();
  const count = Number(value);
  if (!value) return showError(ticketsInput, "Number of tickets is required.");
  if (!Number.isInteger(count) || count < 1 || count > 10) {
    return showError(ticketsInput, "Please enter a valid ticket quantity between 1 and 10.");
  }
  return clearError(ticketsInput);
}

function validateAllFields() {
  const checks = [
    validateName(),
    validateEmail(),
    validatePhone(),
    validateMatch(),
    validateVenue(),
    validateStand(),
    validateTickets()
  ];
  return checks.every(Boolean);
}

function setFormStatus(message, isSuccess) {
  if (!formMessage) return;
  formMessage.textContent = message;
  formMessage.classList.toggle("success", isSuccess);
  formMessage.classList.toggle("failure", !isSuccess);
}

// Live validation, summary update, and sessionStorage draft saving
const fieldValidators = [
  [nameInput, "input", validateName],
  [emailInput, "input", validateEmail],
  [phoneInput, "input", validatePhone],
  [matchSelect, "change", validateMatch],
  [venueSelect, "change", validateVenue],
  [standSelect, "change", validateStand],
  [ticketsInput, "input", validateTickets]
];

fieldValidators.forEach(([field, eventName, validator]) => {
  if (!field) return;
  field.addEventListener(eventName, () => {
    validator();
    updateBookingSummary();
    saveDraftToSession();
    if (formMessage && formMessage.classList.contains("failure")) {
      formMessage.textContent = "";
      formMessage.classList.remove("failure");
    }
  });
});

// Handle booking submission & persist to localStorage
if (bookingForm) {
  bookingForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!validateAllFields()) {
      setFormStatus("Please fix the highlighted errors before submitting.", false);
      return;
    }

    const selectedStand = standSelect ? standSelect.value : "";
    const ticketCount = ticketsInput ? Math.floor(Number(ticketsInput.value)) : 1;
    const ticketPrice = STAND_DETAILS[selectedStand] ? STAND_DETAILS[selectedStand].price : 0;

    const newBooking = {
      id: Date.now(),
      name: nameInput ? nameInput.value.trim() : "",
      email: emailInput ? emailInput.value.trim() : "",
      phone: phoneInput ? phoneInput.value.trim() : "",
      match: matchSelect ? matchSelect.value : "",
      venue: venueSelect ? venueSelect.value : "",
      stand: selectedStand,
      tickets: ticketCount,
      ticketPrice,
      totalAmount: ticketPrice * ticketCount,
      bookedAt: new Date().toLocaleString("en-IN")
    };

    saveBookingRecord(newBooking);
    renderBookingsTable();

    bookingForm.reset();
    document.querySelectorAll(".valid, .invalid").forEach((el) => {
      el.classList.remove("valid", "invalid");
    });
    clearDraftFromSession();
    updateBookingSummary();
    setFormStatus("Ticket booked and saved to local storage!", true);
  });
}

// Restore draft, update summary, and load persisted bookings when page opens
document.addEventListener("DOMContentLoaded", () => {
  restoreDraftFromSession();
  updateBookingSummary();
  renderBookingsTable();
});
