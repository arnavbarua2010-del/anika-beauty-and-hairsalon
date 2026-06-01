// --- STATE MANAGEMENT ---
let selectedServices = {};
let selectedPackage = null;

// --- DYNAMIC CALCULATOR LOGIC ---

// Handles checkbox change directly
function updateCalcItem(id, price, duration, name) {
  const checkbox = document.getElementById(`chk-${id}`);
  if (checkbox) {
    if (checkbox.checked) {
      selectedServices[id] = { name, price, duration };
    } else {
      delete selectedServices[id];
    }
    selectedPackage = null; // Clear package selection if customizing services
    renderTicket();
  }
}

// Handles container click (toggles checkbox and triggers update)
function toggleCalcService(id, price, duration, name) {
  const checkbox = document.getElementById(`chk-${id}`);
  if (checkbox) {
    checkbox.checked = !checkbox.checked;
    updateCalcItem(id, price, duration, name);
  }
}

// Renders the live ticket/receipt overview
function renderTicket() {
  const ticketItemsContainer = document.getElementById('ticketItems');
  const totalValElement = document.getElementById('ticketTotalVal');
  const totalDurationElement = document.getElementById('ticketTotalDuration');
  const bookBtn = document.getElementById('ticketBookBtn');
  
  const keys = Object.keys(selectedServices);
  
  if (keys.length === 0) {
    // Render Empty State
    ticketItemsContainer.innerHTML = `
      <div class="ticket-empty">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="9" cy="21" r="1"></circle>
          <circle cx="20" cy="21" r="1"></circle>
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
        </svg>
        <p>Your pamper slip is empty. <br> Select treatments from the list to begin!</p>
      </div>
    `;
    totalValElement.textContent = '₹0';
    totalDurationElement.textContent = '0 mins';
    bookBtn.disabled = true;
    return;
  }
  
  // Compile list and sums
  let html = '';
  let totalPrice = 0;
  let totalDuration = 0;
  
  keys.forEach(key => {
    const item = selectedServices[key];
    totalPrice += item.price;
    totalDuration += item.duration;
    
    html += `
      <div class="ticket-item">
        <span>${item.name}</span>
        <span>₹${item.price}</span>
      </div>
    `;
  });
  
  ticketItemsContainer.innerHTML = html;
  totalValElement.textContent = `₹${totalPrice}`;
  totalDurationElement.textContent = `${totalDuration} mins`;
  bookBtn.disabled = false;
}

// --- BOOKING DRAWER TRIGGERS ---

// Open/Close the sliding drawer
function toggleBookingDrawer(open) {
  const drawerPanel = document.getElementById('drawerPanel');
  const drawerOverlay = document.getElementById('drawerOverlay');
  const body = document.body;
  
  if (open) {
    drawerPanel.classList.add('open');
    drawerOverlay.classList.add('open');
    body.style.overflow = 'hidden'; // Lock background scroll
    
    // Set default date to today
    const dateInput = document.getElementById('bookDate');
    if (dateInput && !dateInput.value) {
      const today = new Date().toISOString().split('T')[0];
      dateInput.value = today;
      dateInput.min = today;
    }
  } else {
    drawerPanel.classList.remove('open');
    drawerOverlay.classList.remove('open');
    body.style.overflow = '';
  }
}

// Triggers booking with calculator items pre-filled
function bookCalculatorItems() {
  const servicesBox = document.getElementById('drawerSelectedServicesBox');
  const ticketList = document.getElementById('drawerTicketList');
  const totalText = document.getElementById('drawerTotalText');
  
  const keys = Object.keys(selectedServices);
  if (keys.length === 0) return;
  
  let html = '';
  let totalPrice = 0;
  
  keys.forEach(key => {
    const item = selectedServices[key];
    totalPrice += item.price;
    html += `<div style="display:flex; justify-content:space-between;"><span>• ${item.name}</span><span>₹${item.price}</span></div>`;
  });
  
  ticketList.innerHTML = html;
  totalText.textContent = `₹${totalPrice}`;
  servicesBox.style.display = 'block';
  
  toggleBookingDrawer(true);
}

// Book a pre-defined Bento Package
function bookPackage(packageName, price) {
  // Clear any existing calculator state
  clearCalculator();
  
  selectedPackage = { name: packageName, price };
  
  const servicesBox = document.getElementById('drawerSelectedServicesBox');
  const ticketList = document.getElementById('drawerTicketList');
  const totalText = document.getElementById('drawerTotalText');
  
  ticketList.innerHTML = `
    <div style="display:flex; justify-content:space-between;">
      <span style="color:var(--text-dark); font-weight:800;">${packageName}</span>
      <span>₹${price}</span>
    </div>
  `;
  totalText.textContent = `₹${price}`;
  servicesBox.style.display = 'block';
  
  toggleBookingDrawer(true);
}

// Resets checkboxes and calculator state
function clearCalculator() {
  selectedServices = {};
  selectedPackage = null;
  
  // Uncheck all inputs
  const checkboxes = document.querySelectorAll('.calc-checkbox-container input[type="checkbox"]');
  checkboxes.forEach(chk => {
    chk.checked = false;
  });
  
  renderTicket();
}

// --- FORM HANDLING & CONFIRMATION ---

function handleFormSubmit(event) {
  event.preventDefault();
  
  // Simulate API request and show success
  const name = document.getElementById('clientName').value;
  const phone = document.getElementById('clientPhone').value;
  const date = document.getElementById('bookDate').value;
  const time = document.getElementById('bookTime').value;
  
  // Render Success screen inside drawer body temporarily
  const drawerBody = document.getElementById('drawerBody');
  const originalBodyHTML = drawerBody.innerHTML;
  
  const summaryTitle = selectedPackage ? selectedPackage.name : `${Object.keys(selectedServices).length} Customized Services`;
  const summaryPrice = selectedPackage ? selectedPackage.price : Object.values(selectedServices).reduce((sum, item) => sum + item.price, 0);

  drawerBody.innerHTML = `
    <div class="success-state">
      <div class="success-icon">
        <svg viewBox="0 0 24 24">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
      </div>
      <h3 style="font-size:1.8rem; margin-bottom: 1rem; color:var(--text-dark);">Appointment Confirmed!</h3>
      <p style="margin-bottom: 1.5rem; font-weight:700;">Thank you, ${name}!</p>
      
      <div style="background-color: var(--gray-light); border: 2px solid var(--text-dark); border-radius: 8px; padding: 1.25rem; width: 100%; text-align: left; margin-bottom: 2rem; box-shadow: 4px 4px 0 0 #000;">
        <h4 style="margin-bottom: 0.5rem; text-decoration: underline;">Booking Details:</h4>
        <p style="font-size:0.9rem; margin-bottom:4px;"><strong>Service:</strong> ${summaryTitle}</p>
        <p style="font-size:0.9rem; margin-bottom:4px;"><strong>Total Value:</strong> ₹${summaryPrice}</p>
        <p style="font-size:0.9rem; margin-bottom:4px;"><strong>Date:</strong> ${date}</p>
        <p style="font-size:0.9rem; margin-bottom:4px;"><strong>Time Slot:</strong> ${time}</p>
        <p style="font-size:0.9rem; margin-top:8px; font-weight:800; color:#28c840;">✓ No wait checkout enabled!</p>
      </div>
      
      <button class="btn-press btn-black" style="width: 100%;" onclick="closeSuccessDrawer()">Done</button>
    </div>
  `;
  
  // Close booking and clean up after drawer is finished
  window.closeSuccessDrawer = function() {
    toggleBookingDrawer(false);
    
    // Reset state & form
    clearCalculator();
    document.getElementById('bookingForm').reset();
    document.getElementById('drawerSelectedServicesBox').style.display = 'none';
    
    // Re-instate original form HTML for subsequent bookings
    setTimeout(() => {
      drawerBody.innerHTML = originalBodyHTML;
    }, 500);
  };
  
  // Show a gorgeous floating toast notification
  const toast = document.getElementById('bookingToast');
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 4000);
}

// --- MOBILE NAVIGATION BAR TOGGLE ---

function toggleMobileMenu() {
  const body = document.body;
  const mobileNav = document.getElementById('mobileNav');
  
  body.classList.toggle('mobile-menu-active');
  mobileNav.classList.toggle('open');
}
