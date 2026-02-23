const CHENNAI_LOCALITIES = [
  'Adyar',
  'Anna Nagar',
  'Besant Nagar',
  'Guindy',
  'Kodambakkam',
  'Mylapore',
  'Nungambakkam',
  'OMR',
  'T Nagar',
  'Velachery'
];

const EVENTS = [
  { id: 'e1', title: 'Sunset Indie Gig', category: 'Live Music', locality: 'Besant Nagar', dateTime: 'Sat 6:30 PM', budget: '₹500-1200', roomCount: 2, x: 66, y: 58 },
  { id: 'e2', title: 'Mylapore Heritage Walk', category: 'Art & Culture', locality: 'Mylapore', dateTime: 'Sun 7:00 AM', budget: '₹0-500', roomCount: 1, x: 45, y: 52 },
  { id: 'e3', title: 'OMR Improv Night', category: 'Stand-up Comedy', locality: 'OMR', dateTime: 'Fri 8:00 PM', budget: '₹500-1200', roomCount: 3, x: 77, y: 67 },
  { id: 'e4', title: 'Anna Nagar Coffee Crawl', category: 'Food Trail', locality: 'Anna Nagar', dateTime: 'Sat 4:00 PM', budget: '₹0-500', roomCount: 0, x: 38, y: 34 },
  { id: 'e5', title: 'Terracotta Pottery Workshop', category: 'Workshop', locality: 'Adyar', dateTime: 'Sun 11:00 AM', budget: '₹1200+', roomCount: 1, x: 58, y: 61 }
];

const state = {
  isGoogleAuth: false,
  profile: JSON.parse(localStorage.getItem('profile') || 'null'),
  preferences: JSON.parse(localStorage.getItem('preferences') || 'null'),
  selectedEvent: null,
  selectedRoomId: null,
  confirmations: JSON.parse(localStorage.getItem('confirmations') || '[]')
};

const screens = ['onboarding', 'preferences', 'discovery', 'rooms', 'confirm'];

const el = {
  googleBtn: document.getElementById('googleAuthBtn'),
  googleStatus: document.getElementById('googleStatus'),
  onboardingForm: document.getElementById('onboardingForm'),
  localitySelect: document.getElementById('localitySelect'),
  preferencesForm: document.getElementById('preferencesForm'),
  map: document.getElementById('map'),
  eventCard: document.getElementById('eventCard'),
  emptyState: document.getElementById('emptyState'),
  roomsList: document.getElementById('roomsList'),
  selectedEventSummary: document.getElementById('selectedEventSummary'),
  chatBox: document.getElementById('chatBox'),
  chatMessages: document.getElementById('chatMessages'),
  chatForm: document.getElementById('chatForm'),
  chatInput: document.getElementById('chatInput'),
  toConfirmBtn: document.getElementById('toConfirmBtn'),
  confirmStatus: document.getElementById('confirmStatus'),
  confirmBtn: document.getElementById('confirmBtn'),
  revokeBtn: document.getElementById('revokeBtn'),
  reportBtn: document.getElementById('reportBtn'),
  blockBtn: document.getElementById('blockBtn'),
  leaveBtn: document.getElementById('leaveBtn'),
  filterActivity: document.getElementById('filterActivity'),
  filterBudget: document.getElementById('filterBudget'),
  resetFilters: document.getElementById('resetFilters')
};

function showScreen(id) {
  screens.forEach((screenId) => {
    document.getElementById(screenId).classList.toggle('active', screenId === id);
  });
}

function fillLocalities() {
  el.localitySelect.innerHTML = '<option value="">Select</option>' + CHENNAI_LOCALITIES.map((l) => `<option>${l}</option>`).join('');
}

function setupAuth() {
  el.googleBtn.addEventListener('click', () => {
    state.isGoogleAuth = true;
    el.googleStatus.textContent = 'Authenticated via Google ✔';
  });
}

function validForm(form) {
  const ok = form.reportValidity();
  return ok;
}

function setupOnboarding() {
  el.onboardingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!state.isGoogleAuth) {
      alert('Google authentication is mandatory for onboarding.');
      return;
    }
    if (!validForm(el.onboardingForm)) return;

    const data = Object.fromEntries(new FormData(el.onboardingForm));
    state.profile = {
      ...data,
      accountAge: 'New account',
      completedProfileBadge: true,
      meetupConfirmationsCount: state.confirmations.length
    };
    localStorage.setItem('profile', JSON.stringify(state.profile));
    showScreen('preferences');
  });
}

function setupPreferences() {
  if (state.preferences) {
    Object.entries(state.preferences).forEach(([k, v]) => {
      if (el.preferencesForm.elements[k]) el.preferencesForm.elements[k].value = v;
    });
  }

  document.querySelectorAll('[data-back]').forEach((btn) => {
    btn.addEventListener('click', () => showScreen(btn.dataset.back));
  });

  el.preferencesForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validForm(el.preferencesForm)) return;
    state.preferences = Object.fromEntries(new FormData(el.preferencesForm));
    localStorage.setItem('preferences', JSON.stringify(state.preferences));
    buildFilterControls();
    renderMap();
    showScreen('discovery');
  });
}

function buildFilterControls() {
  const categories = [...new Set(EVENTS.map((e) => e.category))];
  const budgets = [...new Set(EVENTS.map((e) => e.budget))];
  el.filterActivity.innerHTML = ['All', ...categories].map((v) => `<option>${v}</option>`).join('');
  el.filterBudget.innerHTML = ['All', ...budgets].map((v) => `<option>${v}</option>`).join('');

  if (state.preferences?.activityType) el.filterActivity.value = state.preferences.activityType;
  if (state.preferences?.budgetBand) el.filterBudget.value = state.preferences.budgetBand;
}

function filteredEvents() {
  const activity = el.filterActivity.value;
  const budget = el.filterBudget.value;
  return EVENTS.filter((evt) => (activity === 'All' || evt.category === activity) && (budget === 'All' || evt.budget === budget));
}

function renderMap() {
  const events = filteredEvents();
  el.map.innerHTML = '';
  el.eventCard.classList.add('hidden');
  el.emptyState.classList.toggle('hidden', events.length > 0);

  events.forEach((evt) => {
    const pin = document.createElement('button');
    pin.className = 'pin';
    pin.style.left = `${evt.x}%`;
    pin.style.top = `${evt.y}%`;
    pin.textContent = '📍';
    pin.title = `${evt.title} · ${evt.locality}`;
    pin.addEventListener('click', () => selectEvent(evt));
    el.map.appendChild(pin);
  });
}

function selectEvent(evt) {
  state.selectedEvent = evt;
  el.eventCard.classList.remove('hidden');
  el.eventCard.innerHTML = `
    <h3>${evt.title}</h3>
    <p><strong>Category:</strong> ${evt.category}</p>
    <p><strong>Locality:</strong> ${evt.locality}</p>
    <p><strong>Date/Time:</strong> ${evt.dateTime}</p>
    <p><strong>Budget:</strong> ${evt.budget}</p>
    <p><strong>Open rooms:</strong> ${evt.roomCount}</p>
    <button class="btn primary" id="toRooms">Continue to room actions</button>
  `;
  document.getElementById('toRooms').addEventListener('click', () => {
    renderRooms();
    showScreen('rooms');
  });
}

function getRoomsForEvent(eventId) {
  const all = JSON.parse(localStorage.getItem('eventRooms') || '{}');
  return all[eventId] || [];
}

function saveRoomsForEvent(eventId, rooms) {
  const all = JSON.parse(localStorage.getItem('eventRooms') || '{}');
  all[eventId] = rooms;
  localStorage.setItem('eventRooms', JSON.stringify(all));
}

function renderRooms() {
  const evt = state.selectedEvent;
  if (!evt) return;

  el.selectedEventSummary.innerHTML = `
    <h3>${evt.title}</h3>
    <p>${evt.locality} · ${evt.dateTime}</p>
    <p>Credibility: ${state.profile?.accountAge || 'New'} · Profile ${state.profile?.completedProfileBadge ? '✅' : '❌'} · Confirmations ${state.confirmations.length}</p>
  `;

  let rooms = getRoomsForEvent(evt.id);
  if (!rooms.length && evt.roomCount > 0) {
    rooms = Array.from({ length: evt.roomCount }, (_, i) => ({ id: `${evt.id}-room-${i + 1}`, participants: 1 + i }));
    saveRoomsForEvent(evt.id, rooms);
  }

  el.roomsList.innerHTML = '';
  if (!rooms.length) {
    const create = document.createElement('button');
    create.className = 'btn primary';
    create.textContent = 'Create first room';
    create.addEventListener('click', () => joinOrCreateRoom({ id: `${evt.id}-room-1`, participants: 1 }, true));
    el.roomsList.appendChild(create);
    return;
  }

  rooms.forEach((room) => {
    const card = document.createElement('div');
    card.className = 'paper';
    card.innerHTML = `<p><strong>${room.id}</strong> · Participants: ${room.participants}</p>`;
    const joinBtn = document.createElement('button');
    joinBtn.className = 'btn secondary';
    joinBtn.textContent = 'Join room';
    joinBtn.addEventListener('click', () => joinOrCreateRoom(room, false));
    card.appendChild(joinBtn);
    el.roomsList.appendChild(card);
  });

  const createAnother = document.createElement('button');
  createAnother.className = 'btn ghost';
  createAnother.textContent = 'Create new room';
  createAnother.addEventListener('click', () => joinOrCreateRoom({ id: `${evt.id}-room-${rooms.length + 1}`, participants: 1 }, true));
  el.roomsList.appendChild(createAnother);
}

function joinOrCreateRoom(room, isCreate) {
  const key = `activeRoom:${state.selectedEvent.id}`;
  const existing = localStorage.getItem(key);
  if (existing && existing !== room.id) {
    alert('You can only be active in one room per event.');
    return;
  }

  localStorage.setItem(key, room.id);
  state.selectedRoomId = room.id;

  if (isCreate) {
    const rooms = getRoomsForEvent(state.selectedEvent.id);
    rooms.push(room);
    saveRoomsForEvent(state.selectedEvent.id, rooms);
    renderRooms();
  }

  alert(`Joined ${room.id} successfully.`);
  renderChat();
}

function renderChat() {
  const key = `chat:${state.selectedRoomId}`;
  const messages = JSON.parse(localStorage.getItem(key) || '[]');
  el.chatMessages.innerHTML = messages.map((m) => `<p class="msg"><strong>${m.author}:</strong> ${m.text}</p>`).join('') || '<p class="msg">No messages yet.</p>';
  el.chatBox.classList.remove('hidden');
}

function setupChat() {
  el.chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!state.selectedRoomId) return;
    const key = `chat:${state.selectedRoomId}`;
    const messages = JSON.parse(localStorage.getItem(key) || '[]');
    messages.push({ author: state.profile?.name || 'You', text: el.chatInput.value.trim() });
    localStorage.setItem(key, JSON.stringify(messages));
    el.chatForm.reset();
    renderChat();
  });

  el.toConfirmBtn.addEventListener('click', () => showScreen('confirm'));
}

function setupSafetyActions() {
  el.reportBtn.addEventListener('click', () => alert('Reported. Safety team will review.'));
  el.blockBtn.addEventListener('click', () => alert('Blocked participant for this room.'));
  el.leaveBtn.addEventListener('click', () => {
    if (!state.selectedEvent) return;
    localStorage.removeItem(`activeRoom:${state.selectedEvent.id}`);
    state.selectedRoomId = null;
    el.chatBox.classList.add('hidden');
    alert('You left the room.');
  });
}

function setupConfirmation() {
  const updateStatus = () => {
    const found = state.confirmations.find((c) => c.eventId === state.selectedEvent?.id && c.roomId === state.selectedRoomId);
    el.confirmStatus.textContent = found
      ? `Confirmed ✔ ${new Date(found.timestamp).toLocaleString()} (event ${found.eventId}, room ${found.roomId})`
      : 'Not confirmed yet.';
  };

  el.confirmBtn.addEventListener('click', () => {
    if (!state.selectedEvent || !state.selectedRoomId) {
      alert('Join a room first.');
      return;
    }
    const payload = {
      eventId: state.selectedEvent.id,
      roomId: state.selectedRoomId,
      timestamp: Date.now(),
      analyticsEvent: 'meetup_confirmed'
    };
    state.confirmations = state.confirmations.filter((c) => !(c.eventId === payload.eventId && c.roomId === payload.roomId));
    state.confirmations.push(payload);
    localStorage.setItem('confirmations', JSON.stringify(state.confirmations));
    el.confirmBtn.classList.add('sealed');
    setTimeout(() => el.confirmBtn.classList.remove('sealed'), 300);
    updateStatus();
  });

  el.revokeBtn.addEventListener('click', () => {
    if (!state.selectedEvent || !state.selectedRoomId) return;
    state.confirmations = state.confirmations.filter((c) => !(c.eventId === state.selectedEvent.id && c.roomId === state.selectedRoomId));
    localStorage.setItem('confirmations', JSON.stringify(state.confirmations));
    updateStatus();
  });

  updateStatus();
}

function setupFilters() {
  [el.filterActivity, el.filterBudget].forEach((node) => node.addEventListener('change', renderMap));
  el.resetFilters.addEventListener('click', () => {
    el.filterActivity.value = 'All';
    el.filterBudget.value = 'All';
    renderMap();
  });
}

function init() {
  fillLocalities();
  setupAuth();
  setupOnboarding();
  setupPreferences();
  setupFilters();
  setupChat();
  setupSafetyActions();
  setupConfirmation();

  if (state.profile && state.preferences) {
    buildFilterControls();
    renderMap();
    showScreen('discovery');
  } else if (state.profile) {
    showScreen('preferences');
  } else {
    showScreen('onboarding');
  }
}

init();
