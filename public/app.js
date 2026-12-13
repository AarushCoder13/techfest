(() => {
  const ADMIN_SECRET = '@admin2027';

  const state = {
    user: null,
    members: [],
    expenses: [],
    documents: [],
    ws: null,
    map: null,
    markers: {},
    watchId: null,
    // WebRTC
    pc: null,
    localStream: null,
    activePeerId: null,
    pendingOffer: null,
    callTimerInterval: null,
    callSeconds: 0,
    isMuted: false
  };

  // DOM Elements
  const signinScreen = document.getElementById('signin-screen');
  const appScreen = document.getElementById('app-screen');
  const signinForm = document.getElementById('signin-form');
  const nameInput = document.getElementById('name-input');
  const adminNameGroup = document.getElementById('admin-name-group');
  const adminDisplayName = document.getElementById('admin-display-name');
  const userBadge = document.getElementById('user-badge');
  const logoutBtn = document.getElementById('logout-btn');

  // Expenses DOM
  const addExpenseCard = document.getElementById('add-expense-card');
  const adminOnlyNote = document.getElementById('admin-only-note');
  const expenseForm = document.getElementById('expense-form');
  const expDateInput = document.getElementById('exp-date');
  const splitMembersList = document.getElementById('split-members-list');
  const selectAllSplitBtn = document.getElementById('select-all-split');
  const expenseListEl = document.getElementById('expense-list');
  const totalExpenseEl = document.getElementById('total-expense');
  const expenseCountEl = document.getElementById('expense-count');
  const myShareEl = document.getElementById('my-share');
  const personSummaryList = document.getElementById('person-summary-list');

  // Map DOM
  const shareLocBtn = document.getElementById('share-loc-btn');
  const simLocBtn = document.getElementById('sim-loc-btn');
  const locationMembersList = document.getElementById('location-members-list');

  // Calls DOM
  const callMembersList = document.getElementById('call-members-list');
  const incomingCallModal = document.getElementById('incoming-call-modal');
  const incomingCallerName = document.getElementById('incoming-caller-name');
  const acceptCallBtn = document.getElementById('accept-call-btn');
  const rejectCallBtn = document.getElementById('reject-call-btn');
  const activeCallBar = document.getElementById('active-call-bar');
  const activeCallPeer = document.getElementById('active-call-peer');
  const callTimerEl = document.getElementById('call-timer');
  const muteBtn = document.getElementById('mute-btn');
  const endCallBtn = document.getElementById('end-call-btn');
  const remoteAudio = document.getElementById('remote-audio');

  // Documents DOM
  const docForm = document.getElementById('doc-form');
  const docSearch = document.getElementById('doc-search');
  const documentsList = document.getElementById('documents-list');

  // Secret Admin Sign-In Detection
  let adminUnlocked = false;
  nameInput.addEventListener('input', () => {
    const val = nameInput.value.trim();
    if (val === ADMIN_SECRET) {
      adminUnlocked = true;
      nameInput.type = 'password'; // Mask the secret pass
      adminNameGroup.classList.remove('hidden');
      adminDisplayName.required = true;
      adminDisplayName.focus();
    } else if (adminUnlocked && val !== ADMIN_SECRET) {
      adminUnlocked = false;
      nameInput.type = 'text';
      adminNameGroup.classList.add('hidden');
      adminDisplayName.required = false;
    }
  });

  signinForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let displayName = nameInput.value.trim();
    let isAdmin = false;

    if (adminUnlocked) {
      displayName = adminDisplayName.value.trim();
      if (!displayName) return;
      isAdmin = true;
    }
    if (!displayName) return;

    const user = {
      id: localStorage.getItem('tripsync_uid') || crypto.randomUUID(),
      name: displayName,
      isAdmin
    };
    localStorage.setItem('tripsync_uid', user.id);

    // Clear secret input immediately so it's never visible
    nameInput.value = '';
    nameInput.type = 'text';
    adminDisplayName.value = '';
    adminNameGroup.classList.add('hidden');
    adminUnlocked = false;

    startApp(user);
  });

  logoutBtn.addEventListener('click', () => {
    if (state.ws) state.ws.close();
    if (state.watchId !== null) navigator.geolocation.clearWatch(state.watchId);
    state.user = null;
    appScreen.classList.add('hidden');
    signinScreen.classList.remove('hidden');
  });

  async function startApp(user) {
    state.user = user;
    signinScreen.classList.add('hidden');
    appScreen.classList.remove('hidden');

    userBadge.textContent = user.isAdmin ? `${user.name} (Admin)` : user.name;
    if (user.isAdmin) {
      addExpenseCard.classList.remove('hidden');
      adminOnlyNote.classList.remove('hidden');
    } else {
      addExpenseCard.classList.add('hidden');
      adminOnlyNote.classList.add('hidden');
    }

    expDateInput.value = new Date().toISOString().slice(0, 10);

    await fetchInitialState();
    connectWebSocket();
    initMap();
  }

  async function fetchInitialState() {
    const res = await fetch('/api/state');
    const data = await res.json();
    state.members = data.members || [];
    state.expenses = data.expenses || [];
    state.documents = data.documents || [];
    renderAll();
  }

  function connectWebSocket() {
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${proto}//${location.host}`);
    state.ws = ws;

    ws.onopen = () => {
      ws.send(JSON.stringify({
        type: 'join',
        payload: state.user
      }));
    };

    ws.onmessage = async (event) => {
      const { type, payload } = JSON.parse(event.data);

      if (type === 'joined') {
        state.user = payload.user;
      } else if (type === 'presence') {
        state.members = payload;
        renderMembers();
        updateMapMarkers();
        renderExpenses();
      } else if (type === 'expense-added') {
        if (!state.expenses.some(e => e.id === payload.id)) {
          state.expenses.unshift(payload);
          renderExpenses();
        }
      } else if (type === 'expense-deleted') {
        state.expenses = state.expenses.filter(e => e.id !== payload.id);
        renderExpenses();
      } else if (type === 'document-added') {
        if (!state.documents.some(d => d.id === payload.id)) {
          state.documents.unshift(payload);
          renderDocuments();
        }
      } else if (type === 'document-deleted') {
        state.documents = state.documents.filter(d => d.id !== payload.id);
        renderDocuments();
      } else if (type === 'call-offer') {
        handleIncomingOffer(payload);
      } else if (type === 'call-answer') {
        if (state.pc) {
          await state.pc.setRemoteDescription(new RTCSessionDescription(payload.answer));
          startCallTimer();
        }
      } else if (type === 'ice-candidate') {
        if (state.pc && payload.candidate) {
          try {
            await state.pc.addIceCandidate(new RTCIceCandidate(payload.candidate));
          } catch {}
        }
      } else if (type === 'call-end' || type === 'call-reject') {
        cleanupCall();
        if (type === 'call-reject') alert('Call was declined.');
      } else if (type === 'call-unavailable') {
        cleanupCall();
        alert('User is currently offline.');
      }
    };
  }

  // Navigation Tabs
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(btn.dataset.tab).classList.add('active');
      if (btn.dataset.tab === 'tab-map' && state.map) {
        setTimeout(() => state.map.invalidateSize(), 150);
      }
    });
  });

  function renderAll() {
    renderMembers();
    renderExpenses();
    renderDocuments();
    updateMapMarkers();
  }

  // ================= EXPENSES =================
  selectAllSplitBtn.addEventListener('click', () => {
    const boxes = splitMembersList.querySelectorAll('input[type="checkbox"]');
    const allChecked = Array.from(boxes).every(b => b.checked);
    boxes.forEach(b => (b.checked = !allChecked));
  });

  expenseForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('exp-title').value.trim();
    const amount = parseFloat(document.getElementById('exp-amount').value);
    const date = expDateInput.value;
    const splitBetween = Array.from(
      splitMembersList.querySelectorAll('input[type="checkbox"]:checked')
    ).map(cb => cb.value);

    if (splitBetween.length === 0) {
      alert('Please select at least one person to split this expense.');
      return;
    }

    const res = await fetch('/api/expenses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        amount,
        date,
        splitBetween,
        addedBy: state.user.name,
        isAdmin: state.user.isAdmin
      })
    });

    if (res.ok) {
      expenseForm.reset();
      expDateInput.value = new Date().toISOString().slice(0, 10);
    } else {
      const err = await res.json();
      alert(err.error || 'Failed to add expense');
    }
  });

  async function deleteExpense(id) {
    if (!confirm('Delete this expense?')) return;
    await fetch(`/api/expenses/${id}`, {
      method: 'DELETE',
      headers: { 'x-is-admin': String(state.user.isAdmin) }
    });
  }

  function renderExpenses() {
    // Split checkboxes
    splitMembersList.innerHTML = state.members
      .map(
        m => `
      <label class="split-chip">
        <input type="checkbox" value="${escapeHtml(m.name)}" checked />
        <span>${escapeHtml(m.name)}</span>
      </label>`
      )
      .join('');

    // Totals & per-person summary
    let total = 0;
    const perPerson = {};
    state.members.forEach(m => (perPerson[m.name] = 0));

    state.expenses.forEach(exp => {
      total += exp.amount;
      const count = exp.splitBetween.length || 1;
      const share = exp.amount / count;
      exp.splitBetween.forEach(person => {
        perPerson[person] = (perPerson[person] || 0) + share;
      });
    });

    totalExpenseEl.textContent = `₹${total.toFixed(2)}`;
    expenseCountEl.textContent = `${state.expenses.length} ${state.expenses.length === 1 ? 'entry' : 'entries'}`;
    const myTotal = perPerson[state.user?.name] || 0;
    myShareEl.textContent = `₹${myTotal.toFixed(2)}`;

    const entries = Object.entries(perPerson);
    personSummaryList.innerHTML = entries.length
      ? entries
          .map(
            ([name, amt]) => `
        <div class="person-summary-item">
          <span>${escapeHtml(name)}</span>
          <strong>₹${amt.toFixed(2)}</strong>
        </div>`
          )
          .join('')
      : '<p class="muted">No expenses recorded yet.</p>';

    // Expense list
    expenseListEl.innerHTML = state.expenses.length
      ? state.expenses
          .map(
            exp => `
        <div class="expense-item">
          <div>
            <strong>${escapeHtml(exp.title)}</strong>
            <div class="expense-meta">
              ${escapeHtml(exp.date)} • Split: ${escapeHtml(exp.splitBetween.join(', '))}
            </div>
          </div>
          <div class="expense-right">
            <span class="expense-amount">₹${exp.amount.toFixed(2)}</span>
            ${
              state.user?.isAdmin
                ? `<button class="btn btn-danger btn-xs" onclick="window.__deleteExpense('${exp.id}')">✕</button>`
                : ''
            }
          </div>
        </div>`
          )
          .join('')
      : '<p class="muted">No expenses yet.</p>';
  }
  window.__deleteExpense = deleteExpense;

  // ================= LIVE MAP =================
  function initMap() {
    if (state.map) return;
    state.map = L.map('map').setView([20.5937, 78.9629], 5);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(state.map);
  }

  function updateMapMarkers() {
    if (!state.map) return;
    const bounds = [];

    state.members.forEach(m => {
      if (m.location && typeof m.location.lat === 'number') {
        const { lat, lng } = m.location;
        bounds.push([lat, lng]);
        const label = `${escapeHtml(m.name)} (${m.online ? 'Online' : 'Offline'})`;

        if (state.markers[m.id]) {
          state.markers[m.id].setLatLng([lat, lng]).setPopupContent(label);
        } else {
          state.markers[m.id] = L.marker([lat, lng]).addTo(state.map).bindPopup(label);
        }
      }
    });

    if (bounds.length > 0) {
      state.map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
    }
  }

  shareLocBtn.addEventListener('click', () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    if (state.watchId !== null) {
      navigator.geolocation.clearWatch(state.watchId);
      state.watchId = null;
      shareLocBtn.textContent = 'Share My Location';
      return;
    }

    shareLocBtn.textContent = 'Sharing Live...';
    state.watchId = navigator.geolocation.watchPosition(
      (pos) => {
        sendLocation(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy);
      },
      (err) => {
        alert('Location error: ' + err.message);
        shareLocBtn.textContent = 'Share My Location';
      },
      { enableHighAccuracy: true, maximumAge: 5000 }
    );
  });

  simLocBtn.addEventListener('click', () => {
    // Randomize slightly around New Delhi / Mumbai / Bangalore for quick testing
    const lat = 28.6139 + (Math.random() - 0.5) * 0.04;
    const lng = 77.2090 + (Math.random() - 0.5) * 0.04;
    sendLocation(lat, lng, 15);
  });

  function sendLocation(lat, lng, accuracy) {
    if (state.ws && state.ws.readyState === WebSocket.OPEN) {
      state.ws.send(JSON.stringify({
        type: 'location',
        payload: { lat, lng, accuracy }
      }));
    }
  }

  function renderMembers() {
    // Location tab list
    locationMembersList.innerHTML = state.members
      .map(
        m => `
      <div class="member-item">
        <div>
          <span class="status-dot ${m.online ? 'online' : ''}"></span>
          <strong>${escapeHtml(m.name)}</strong> ${m.isAdmin ? '<span class="pill">Admin</span>' : ''}
          <div class="member-meta">
            ${
              m.location
                ? `Lat: ${m.location.lat.toFixed(4)}, Lng: ${m.location.lng.toFixed(4)}`
                : 'Location not shared yet'
            }
          </div>
        </div>
      </div>`
      )
      .join('');

    // Calls tab list
    const others = state.members.filter(m => m.id !== state.user?.id);
    callMembersList.innerHTML = others.length
      ? others
          .map(
            m => `
        <div class="member-item">
          <div>
            <span class="status-dot ${m.online ? 'online' : ''}"></span>
            <strong>${escapeHtml(m.name)}</strong>
            <div class="member-meta">${m.online ? 'Online — Ready for in-app call' : 'Offline'}</div>
          </div>
          <button
            class="btn btn-success btn-sm"
            ${m.online ? '' : 'disabled style="opacity:0.45;cursor:not-allowed;"'}
            onclick="window.__startCall('${m.id}', '${escapeHtml(m.name)}')"
          >
            📞 Call
          </button>
        </div>`
          )
          .join('')
      : '<p class="muted">No other members have joined yet.</p>';
  }

  // ================= IN-APP WEBRTC CALLING =================
  const rtcConfig = {
    iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
  };

  async function startCall(targetUserId, targetName) {
    try {
      state.localStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      alert('Microphone access is required for in-app calls: ' + err.message);
      return;
    }

    state.activePeerId = targetUserId;
    activeCallPeer.textContent = `Calling ${targetName}...`;
    activeCallBar.classList.remove('hidden');

    createPeerConnection(targetUserId);
    const offer = await state.pc.createOffer();
    await state.pc.setLocalDescription(offer);

    state.ws.send(JSON.stringify({
      type: 'call-offer',
      payload: {
        targetUserId,
        callerName: state.user.name,
        offer
      }
    }));
  }
  window.__startCall = startCall;

  function createPeerConnection(peerId) {
    const pc = new RTCPeerConnection(rtcConfig);
    state.pc = pc;

    state.localStream.getTracks().forEach(track => pc.addTrack(track, state.localStream));

    pc.ontrack = (event) => {
      remoteAudio.srcObject = event.streams[0];
    };

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        state.ws.send(JSON.stringify({
          type: 'ice-candidate',
          payload: { targetUserId: peerId, candidate: event.candidate }
        }));
      }
    };

    pc.onconnectionstatechange = () => {
      if (['disconnected', 'failed', 'closed'].includes(pc.connectionState)) {
        cleanupCall();
      }
    };
  }

  function handleIncomingOffer(payload) {
    state.pendingOffer = payload;
    incomingCallerName.textContent = `${payload.callerName} is calling...`;
    incomingCallModal.classList.remove('hidden');
  }

  acceptCallBtn.addEventListener('click', async () => {
    const { fromUserId, callerName, offer } = state.pendingOffer;
    incomingCallModal.classList.add('hidden');

    try {
      state.localStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      alert('Microphone access required: ' + err.message);
      return;
    }

    state.activePeerId = fromUserId;
    activeCallPeer.textContent = `In call with ${callerName}`;
    activeCallBar.classList.remove('hidden');

    createPeerConnection(fromUserId);
    await state.pc.setRemoteDescription(new RTCSessionDescription(offer));
    const answer = await state.pc.createAnswer();
    await state.pc.setLocalDescription(answer);

    state.ws.send(JSON.stringify({
      type: 'call-answer',
      payload: { targetUserId: fromUserId, answer }
    }));

    startCallTimer();
  });

  rejectCallBtn.addEventListener('click', () => {
    if (state.pendingOffer) {
      state.ws.send(JSON.stringify({
        type: 'call-reject',
        payload: { targetUserId: state.pendingOffer.fromUserId }
      }));
    }
    state.pendingOffer = null;
    incomingCallModal.classList.add('hidden');
  });

  muteBtn.addEventListener('click', () => {
    if (!state.localStream) return;
    state.isMuted = !state.isMuted;
    state.localStream.getAudioTracks().forEach(t => (t.enabled = !state.isMuted));
    muteBtn.textContent = state.isMuted ? 'Unmute' : 'Mute';
  });

  endCallBtn.addEventListener('click', () => {
    if (state.activePeerId && state.ws) {
      state.ws.send(JSON.stringify({
        type: 'call-end',
        payload: { targetUserId: state.activePeerId }
      }));
    }
    cleanupCall();
  });

  function startCallTimer() {
    clearInterval(state.callTimerInterval);
    state.callSeconds = 0;
    callTimerEl.textContent = '00:00';
    state.callTimerInterval = setInterval(() => {
      state.callSeconds++;
      const mins = String(Math.floor(state.callSeconds / 60)).padStart(2, '0');
      const secs = String(state.callSeconds % 60).padStart(2, '0');
      callTimerEl.textContent = `${mins}:${secs}`;
    }, 1000);
  }

  function cleanupCall() {
    clearInterval(state.callTimerInterval);
    if (state.pc) {
      state.pc.close();
      state.pc = null;
    }
    if (state.localStream) {
      state.localStream.getTracks().forEach(t => t.stop());
      state.localStream = null;
    }
    state.activePeerId = null;
    state.pendingOffer = null;
    state.isMuted = false;
    muteBtn.textContent = 'Mute';
    activeCallBar.classList.add('hidden');
    incomingCallModal.classList.add('hidden');
  }

  // ================= DOCUMENTS VAULT =================
  docForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('doc-title').value.trim();
    const ownerName = document.getElementById('doc-owner').value.trim();
    const category = document.getElementById('doc-category').value;
    const fileInput = document.getElementById('doc-file');
    const file = fileInput.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const res = await fetch('/api/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          ownerName,
          category,
          fileName: file.name,
          dataUrl: reader.result
        })
      });
      if (res.ok) {
        docForm.reset();
      } else {
        alert('Failed to upload document.');
      }
    };
    reader.readAsDataURL(file);
  });

  docSearch.addEventListener('input', renderDocuments);

  async function deleteDocument(id) {
    if (!confirm('Delete this document?')) return;
    await fetch(`/api/documents/${id}`, { method: 'DELETE' });
  }
  window.__deleteDocument = deleteDocument;

  function renderDocuments() {
    const q = docSearch.value.trim().toLowerCase();
    const filtered = state.documents.filter(
      d =>
        d.title.toLowerCase().includes(q) ||
        d.ownerName.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q)
    );

    documentsList.innerHTML = filtered.length
      ? filtered
          .map(
            d => `
        <div class="doc-item">
          <div>
            <strong>${escapeHtml(d.title)}</strong>
            <div class="doc-meta">
              Owner: ${escapeHtml(d.ownerName)} • ${escapeHtml(d.category)} • ${(d.size / 1024).toFixed(1)} KB
            </div>
          </div>
          <div class="doc-actions">
            <a href="${d.url}" target="_blank" class="btn btn-primary btn-xs">View</a>
            <a href="${d.url}" download="${escapeHtml(d.fileName)}" class="btn btn-ghost btn-xs">Save</a>
            <button class="btn btn-danger btn-xs" onclick="window.__deleteDocument('${d.id}')">✕</button>
          </div>
        </div>`
          )
          .join('')
      : '<p class="muted">No matching documents found.</p>';
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
})();
