(() => {
  const ADMIN_SECRET = '@admin2027';

  const STATIC_DOCS = [
    { id: 'static-1', title: 'Aarush Ticket', ownerName: 'Aarush', category: 'Tickets', fileName: 'AARUSH TICKEt.pdf', size: 43641, url: '/AARUSH%20TICKEt.pdf' },
    { id: 'static-2', title: 'Aarush Techfest Pass', ownerName: 'Aarush', category: 'Passes / Permits', fileName: 'AARUSH_KAILASH_SHAH_Techfest_Pass (1).pdf', size: 3839873, url: '/AARUSH_KAILASH_SHAH_Techfest_Pass%20(1).pdf' },
    { id: 'static-3', title: 'Abhibus Ticket 1', ownerName: 'Everyone', category: 'Tickets', fileName: 'Abhibus_AZ5845634124.pdf', size: 22846, url: '/Abhibus_AZ5845634124.pdf' },
    { id: 'static-4', title: 'Abhibus Ticket 2', ownerName: 'Everyone', category: 'Tickets', fileName: 'Abhibus_AZ5845688120.pdf', size: 22750, url: '/Abhibus_AZ5845688120.pdf' },
    { id: 'static-5', title: 'Ronald Techfest Pass', ownerName: 'Ronald', category: 'Passes / Permits', fileName: 'Ronald_Maryan_Rodriques_Techfest_Pass (1).pdf', size: 3825082, url: '/Ronald_Maryan_Rodriques_Techfest_Pass%20(1).pdf' },
    { id: 'static-6', title: 'Ticket', ownerName: 'Everyone', category: 'Tickets', fileName: 'Ticket.pdf', size: 44067, url: '/Ticket.pdf' },
    { id: 'static-8', title: 'Pass Image 2', ownerName: 'Everyone', category: 'Passes / Permits', fileName: 'WhatsApp Image 2026-12-13 at 12.11.17 PM.jpeg', size: 54440, url: '/WhatsApp%20Image%202026-12-13%20at%2012.11.17%20PM.jpeg' },
    { id: 'static-10', title: 'Darshil Techfest Pass', ownerName: 'Darshil', category: 'Passes / Permits', fileName: 'DARSHIL_RANJITSINH_POWAR_Techfest_Pass (2).pdf', size: 3316665, url: '/DARSHIL_RANJITSINH_POWAR_Techfest_Pass%20(2).pdf' },
    { id: 'static-11', title: 'Kartik Techfest Pass (Full)', ownerName: 'Kartik', category: 'Passes / Permits', fileName: 'KARTIK_PARIKSHIT_KADAM_Techfest_Pass (1).pdf', size: 3336367, url: '/KARTIK_PARIKSHIT_KADAM_Techfest_Pass%20(1).pdf' },
    { id: 'static-12', title: 'Om Jadhav Aadhaar Card', ownerName: 'Om Jadhav', category: 'ID / Passport', fileName: 'Adhaar Card om jadhav.pdf', size: 1183697, url: '/Adhaar%20Card%20om%20jadhav.pdf' },
    { id: 'static-13', title: 'EAadhaar', ownerName: 'Everyone', category: 'ID / Passport', fileName: 'EAadhaar_2085208670192820160924160109_07122026212636.pdf', size: 1188062, url: '/EAadhaar_2085208670192820160924160109_07122026212636.pdf' },
    { id: 'static-14', title: 'Om Jadhav Techfest Pass', ownerName: 'Om Jadhav', category: 'Passes / Permits', fileName: 'TechFest Pass om jadhav.pdf', size: 3882049, url: '/TechFest%20Pass%20om%20jadhav.pdf' },
    { id: 'static-15', title: 'Pass Image 3', ownerName: 'Everyone', category: 'Passes / Permits', fileName: 'WhatsApp Image 2026-12-12 at 10.53.06 PM.jpeg', size: 89932, url: '/WhatsApp%20Image%202026-12-12%20at%2010.53.06%20PM.jpeg' },
    { id: 'static-16', title: 'Om Jadhav Workshop Pass', ownerName: 'Om Jadhav', category: 'Passes / Permits', fileName: 'Workshop Pass om jadhav.pdf', size: 43876, url: '/Workshop%20Pass%20om%20jadhav.pdf' },
    { id: 'static-17', title: 'Aarush Aadhar', ownerName: 'Aarush', category: 'ID / Passport', fileName: 'Aarush Aadhar.pdf', size: 947831, url: '/Aarush%20Aadhar.pdf' },
    { id: 'static-18', title: 'S0T1000156 Ticket', ownerName: 'Everyone', category: 'Tickets', fileName: 'S0T1000156_2611111149003.pdf', size: 492145, url: '/S0T1000156_2611111149003.pdf' }
  ];

  const STATIC_TIMETABLE = [
    { id: 'tt-1', day: '15 Dec 2026 (Tue)', time: '9:00 AM – 6:00 PM', title: 'Agentic AI Workshop', notes: 'Full Day • IIT Bombay' },
    { id: 'tt-2', day: '15 Dec 2026 (Tue)', time: '11:00 AM – 12:20 PM', title: 'ZeroCode Wildcard', notes: '1 hr 20 min • IIT Bombay (Overlaps with Agentic AI Workshop)' },
    { id: 'tt-3', day: '15 Dec 2026 (Tue)', time: 'To Be Confirmed', title: 'SparkX Wildcard', notes: 'IIT Bombay (Confirm timing with organizers)' },
    { id: 'tt-4', day: '16 Dec 2026 (Wed)', time: '9:00 AM – 6:00 PM', title: 'Agentic AI Workshop – Day 2', notes: 'Full Day • IIT Bombay' }
  ];

  const state = {
    user: null,
    members: [],
    expenses: JSON.parse(localStorage.getItem('tripsync_expenses') || '[]'),
    documents: JSON.parse(localStorage.getItem('tripsync_documents') || '[]'),
    timetable: JSON.parse(localStorage.getItem('tripsync_timetable') || '[]'),
    ably: null,
    channel: null,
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
  const expSplitCountInput = document.getElementById('exp-split-count');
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

  // Time Table DOM
  const addTimetableCard = document.getElementById('add-timetable-card');
  const timetableForm = document.getElementById('timetable-form');
  const timetableList = document.getElementById('timetable-list');

  function saveLocal() {
    localStorage.setItem('tripsync_expenses', JSON.stringify(state.expenses));
    localStorage.setItem('tripsync_documents', JSON.stringify(state.documents));
    localStorage.setItem('tripsync_timetable', JSON.stringify(state.timetable));
    fetch('/api/state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        expenses: state.expenses,
        documents: state.documents
      })
    }).catch(() => {});
  }

  // Secret Admin Sign-In Detection
  let adminUnlocked = false;
  nameInput.addEventListener('input', () => {
    const val = nameInput.value.trim();
    if (val === ADMIN_SECRET) {
      adminUnlocked = true;
      nameInput.type = 'password';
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
      isAdmin,
      location: null
    };
    localStorage.setItem('tripsync_uid', user.id);
    localStorage.setItem('tripsync_user', JSON.stringify(user));

    nameInput.value = '';
    nameInput.type = 'text';
    adminDisplayName.value = '';
    adminNameGroup.classList.add('hidden');
    adminUnlocked = false;

    startApp(user);
  });

  logoutBtn.addEventListener('click', () => {
    if (state.ably) state.ably.close();
    if (state.watchId !== null) navigator.geolocation.clearWatch(state.watchId);
    localStorage.removeItem('tripsync_user');
    state.user = null;
    appScreen.classList.add('hidden');
    signinScreen.classList.remove('hidden');
  });

  async function startApp(user) {
    state.user = user;
    state.members = [{ ...user, online: true }];
    signinScreen.classList.add('hidden');
    appScreen.classList.remove('hidden');

    userBadge.textContent = user.isAdmin ? `${user.name} (Admin)` : user.name;
    if (user.isAdmin) {
      addExpenseCard.classList.remove('hidden');
      addTimetableCard.classList.remove('hidden');
      adminOnlyNote.classList.remove('hidden');
    } else {
      addExpenseCard.classList.add('hidden');
      addTimetableCard.classList.add('hidden');
      adminOnlyNote.classList.add('hidden');
    }

    expDateInput.value = new Date().toISOString().slice(0, 10);

    try {
      const res = await fetch('/api/state');
      if (res.ok) {
        const data = await res.json();
        if (data.blobConfigured) {
          state.expenses = data.expenses || [];
          state.documents = data.documents || [];
          localStorage.setItem('tripsync_expenses', JSON.stringify(state.expenses));
          localStorage.setItem('tripsync_documents', JSON.stringify(state.documents));
        }
      }
    } catch {}

    STATIC_DOCS.forEach(sd => {
      if (!state.documents.some(d => d.id === sd.id)) {
        state.documents.push(sd);
      }
    });

    STATIC_TIMETABLE.forEach(st => {
      if (!state.timetable.some(t => t.id === st.id)) {
        state.timetable.push(st);
      }
    });

    renderAll();
    connectAbly();
    initMap();
  }

  function connectAbly() {
    const ably = new Ably.Realtime({
      authUrl: `/api/ably-token?clientId=${encodeURIComponent(state.user.id)}`
    });
    state.ably = ably;

    const channel = ably.channels.get('tripsync-room');
    state.channel = channel;

    const syncPresence = () => {
      channel.presence.get((err, members) => {
        if (err || !members) return;
        state.members = members.map(m => ({
          ...m.data,
          id: m.clientId,
          online: true
        }));
        renderMembers();
        updateMapMarkers();
        renderExpenses();
      });
    };

    ably.connection.on('failed', (err) => {
      console.error('Ably connection failed:', err);
      userBadge.textContent = `${state.user.name} (Offline)`;
    });

    ably.connection.on('connected', () => {
      channel.attach((err) => {
        if (err) return;
        channel.presence.subscribe(['enter', 'update', 'leave'], syncPresence);
        channel.presence.enter(state.user, () => {
          syncPresence();
        });
      });
    });

    setInterval(syncPresence, 4000);

    // Real-time events
    channel.subscribe('expense-added', (msg) => {
      if (!state.expenses.some(e => e.id === msg.data.id)) {
        state.expenses.unshift(msg.data);
        saveLocal();
        renderExpenses();
      }
    });

    channel.subscribe('expense-deleted', (msg) => {
      state.expenses = state.expenses.filter(e => e.id !== msg.data.id);
      saveLocal();
      renderExpenses();
    });

    channel.subscribe('document-added', (msg) => {
      if (!state.documents.some(d => d.id === msg.data.id)) {
        state.documents.unshift(msg.data);
        saveLocal();
        renderDocuments();
      }
    });

    channel.subscribe('document-deleted', (msg) => {
      state.documents = state.documents.filter(d => d.id !== msg.data.id);
      saveLocal();
      renderDocuments();
    });

    channel.subscribe('document-updated', (msg) => {
      const idx = state.documents.findIndex(d => d.id === msg.data.id);
      if (idx !== -1) {
        state.documents[idx] = msg.data;
        saveLocal();
        renderDocuments();
      }
    });

    channel.subscribe('timetable-added', (msg) => {
      if (!state.timetable.some(t => t.id === msg.data.id)) {
        state.timetable.push(msg.data);
        saveLocal();
        renderTimetable();
      }
    });

    channel.subscribe('timetable-deleted', (msg) => {
      state.timetable = state.timetable.filter(t => t.id !== msg.data.id);
      saveLocal();
      renderTimetable();
    });

    // WebRTC Signaling over Ably
    channel.subscribe('call-offer', (msg) => {
      if (msg.data.targetUserId === state.user.id) {
        handleIncomingOffer(msg.data);
      }
    });

    channel.subscribe('call-answer', async (msg) => {
      if (msg.data.targetUserId === state.user.id && state.pc) {
        await state.pc.setRemoteDescription(new RTCSessionDescription(msg.data.answer));
        startCallTimer();
      }
    });

    channel.subscribe('ice-candidate', async (msg) => {
      if (msg.data.targetUserId === state.user.id && state.pc && msg.data.candidate) {
        try {
          await state.pc.addIceCandidate(new RTCIceCandidate(msg.data.candidate));
        } catch {}
      }
    });

    channel.subscribe('call-end', (msg) => {
      if (msg.data.targetUserId === state.user.id) cleanupCall();
    });

    channel.subscribe('call-reject', (msg) => {
      if (msg.data.targetUserId === state.user.id) {
        cleanupCall();
        alert('Call was declined.');
      }
    });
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
    renderTimetable();
    updateMapMarkers();
  }

  // ================= EXPENSES =================
  expenseForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!state.user.isAdmin) return;

    const title = document.getElementById('exp-title').value.trim();
    const amount = parseFloat(document.getElementById('exp-amount').value);
    const date = expDateInput.value;
    const splitCount = Math.max(1, parseInt(expSplitCountInput.value, 10) || 1);

    const expense = {
      id: crypto.randomUUID(),
      title,
      amount: Number(amount.toFixed(2)),
      date,
      splitCount,
      addedBy: state.user.name,
      createdAt: new Date().toISOString()
    };

    state.expenses.unshift(expense);
    saveLocal();
    renderExpenses();
    if (state.channel) state.channel.publish('expense-added', expense);

    expenseForm.reset();
    expDateInput.value = new Date().toISOString().slice(0, 10);
    expSplitCountInput.value = 1;
  });

  async function deleteExpense(id) {
    if (!state.user.isAdmin) return;
    if (!confirm('Delete this expense?')) return;
    state.expenses = state.expenses.filter(e => e.id !== id);
    saveLocal();
    renderExpenses();
    if (state.channel) state.channel.publish('expense-deleted', { id });
  }

  function renderExpenses() {
    let total = 0;
    let totalPerPersonShare = 0;

    state.expenses.forEach(exp => {
      total += exp.amount;
      const count = exp.splitCount || (exp.splitBetween ? exp.splitBetween.length : 1) || 1;
      totalPerPersonShare += exp.amount / count;
    });

    totalExpenseEl.textContent = `₹${total.toFixed(2)}`;
    expenseCountEl.textContent = `${state.expenses.length} ${state.expenses.length === 1 ? 'entry' : 'entries'}`;
    myShareEl.textContent = `₹${totalPerPersonShare.toFixed(2)}`;

    personSummaryList.innerHTML = `<div class="person-summary-item"><span>Total Per-Person Share</span><strong>₹${totalPerPersonShare.toFixed(2)}</strong></div>`;

    expenseListEl.innerHTML = state.expenses.length
      ? state.expenses
          .map(exp => {
            const count = exp.splitCount || (exp.splitBetween ? exp.splitBetween.length : 1) || 1;
            const each = (exp.amount / count).toFixed(2);
            return `
        <div class="expense-item">
          <div>
            <strong>${escapeHtml(exp.title)}</strong>
            <div class="expense-meta">
              ${escapeHtml(exp.date)} • Divided by ${count} (₹${each} each)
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
        </div>`;
          })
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
        const label = `${escapeHtml(m.name)} (Online)`;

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
    const lat = 28.6139 + (Math.random() - 0.5) * 0.04;
    const lng = 77.2090 + (Math.random() - 0.5) * 0.04;
    sendLocation(lat, lng, 15);
  });

  function sendLocation(lat, lng, accuracy) {
    state.user.location = { lat, lng, accuracy, updatedAt: new Date().toISOString() };
    if (state.channel) {
      state.channel.presence.update(state.user);
    }
  }

  function renderMembers() {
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

    const others = state.members.filter(m => m.id !== state.user?.id);
    callMembersList.innerHTML = others.length
      ? others
          .map(
            m => `
        <div class="member-item">
          <div>
            <span class="status-dot ${m.online ? 'online' : ''}"></span>
            <strong>${escapeHtml(m.name)}</strong>
            <div class="member-meta">Online — Ready for in-app call</div>
          </div>
          <button
            class="btn btn-success btn-sm"
            onclick="window.__startCall('${m.id}', '${escapeHtml(m.name)}')"
          >
            📞 Call
          </button>
        </div>`
          )
          .join('')
      : '<p class="muted">No other members are online right now.</p>';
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

    state.channel.publish('call-offer', {
      targetUserId,
      fromUserId: state.user.id,
      callerName: state.user.name,
      offer
    });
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
        state.channel.publish('ice-candidate', {
          targetUserId: peerId,
          fromUserId: state.user.id,
          candidate: event.candidate
        });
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

    state.channel.publish('call-answer', {
      targetUserId: fromUserId,
      fromUserId: state.user.id,
      answer
    });

    startCallTimer();
  });

  rejectCallBtn.addEventListener('click', () => {
    if (state.pendingOffer && state.channel) {
      state.channel.publish('call-reject', {
        targetUserId: state.pendingOffer.fromUserId,
        fromUserId: state.user.id
      });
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
    if (state.activePeerId && state.channel) {
      state.channel.publish('call-end', {
        targetUserId: state.activePeerId,
        fromUserId: state.user.id
      });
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
  docForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('doc-title').value.trim();
    const ownerName = document.getElementById('doc-owner').value.trim();
    const category = document.getElementById('doc-category').value;
    const fileInput = document.getElementById('doc-file');
    const file = fileInput.files[0];
    if (!file) return;

    const submitBtn = docForm.querySelector('button[type="submit"]');
    const origText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Uploading...';

    try {
      const { upload } = await import('/blob-client.js');
      const blob = await upload(file.name, file, {
        access: 'public',
        handleUploadUrl: '/api/upload',
        multipart: true
      });

      const doc = {
        id: crypto.randomUUID(),
        title,
        ownerName,
        category,
        fileName: file.name,
        size: file.size,
        url: blob.url,
        uploadedAt: new Date().toISOString()
      };
      state.documents.unshift(doc);
      saveLocal();
      renderDocuments();
      if (state.channel) state.channel.publish('document-added', doc);
      docForm.reset();
    } catch (err) {
      alert('Upload failed: ' + err.message);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = origText;
    }
  });

  docSearch.addEventListener('input', renderDocuments);

  async function deleteDocument(id) {
    if (!confirm('Delete this document?')) return;
    state.documents = state.documents.filter(d => d.id !== id);
    saveLocal();
    renderDocuments();
    if (state.channel) state.channel.publish('document-deleted', { id });
  }
  window.__deleteDocument = deleteDocument;

  const editDocModal = document.getElementById('edit-doc-modal');
  const editDocForm = document.getElementById('edit-doc-form');
  const cancelEditDocBtn = document.getElementById('cancel-edit-doc');

  function editDocument(id) {
    const doc = state.documents.find(d => d.id === id);
    if (!doc) return;
    document.getElementById('edit-doc-id').value = doc.id;
    document.getElementById('edit-doc-title').value = doc.title;
    document.getElementById('edit-doc-owner').value = doc.ownerName;
    document.getElementById('edit-doc-category').value = doc.category || 'Other';
    editDocModal.classList.remove('hidden');
  }
  window.__editDocument = editDocument;

  cancelEditDocBtn.addEventListener('click', () => {
    editDocModal.classList.add('hidden');
  });

  editDocForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-doc-id').value;
    const doc = state.documents.find(d => d.id === id);
    if (!doc) return;

    doc.title = document.getElementById('edit-doc-title').value.trim() || doc.title;
    doc.ownerName = document.getElementById('edit-doc-owner').value.trim() || doc.ownerName;
    doc.category = document.getElementById('edit-doc-category').value;

    saveLocal();
    renderDocuments();
    if (state.channel) state.channel.publish('document-updated', doc);
    editDocModal.classList.add('hidden');
  });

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
            <button class="btn btn-ghost btn-xs" onclick="window.__editDocument('${d.id}')">Edit</button>
            <a href="${d.url}" download="${escapeHtml(d.fileName)}" class="btn btn-ghost btn-xs">Save</a>
            <button class="btn btn-danger btn-xs" onclick="window.__deleteDocument('${d.id}')">✕</button>
          </div>
        </div>`
          )
          .join('')
      : '<p class="muted">No matching documents found.</p>';
  }

  // ================= TIME TABLE =================
  timetableForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!state.user?.isAdmin) return;
    const item = {
      id: crypto.randomUUID(),
      day: document.getElementById('tt-day').value.trim(),
      time: document.getElementById('tt-time').value.trim(),
      title: document.getElementById('tt-title').value.trim(),
      notes: document.getElementById('tt-notes').value.trim()
    };
    state.timetable.push(item);
    saveLocal();
    renderTimetable();
    if (state.channel) state.channel.publish('timetable-added', item);
    timetableForm.reset();
  });

  function deleteTimetableItem(id) {
    if (!state.user?.isAdmin) return;
    state.timetable = state.timetable.filter(t => t.id !== id);
    saveLocal();
    renderTimetable();
    if (state.channel) state.channel.publish('timetable-deleted', { id });
  }
  window.__deleteTimetableItem = deleteTimetableItem;

  function renderTimetable() {
    timetableList.innerHTML = state.timetable.length
      ? state.timetable
          .map(
            t => `
        <div class="doc-item">
          <div>
            <strong>${escapeHtml(t.title)}</strong>
            <div class="doc-meta">
              ${escapeHtml(t.day)} • ${escapeHtml(t.time)}${t.notes ? ' • ' + escapeHtml(t.notes) : ''}
            </div>
          </div>
          ${
            state.user?.isAdmin
              ? `<button class="btn btn-danger btn-xs" onclick="window.__deleteTimetableItem('${t.id}')">✕</button>`
              : ''
          }
        </div>`
          )
          .join('')
      : '<p class="muted">No schedule items added yet.</p>';
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Auto-login on refresh if user was signed in
  const savedUser = localStorage.getItem('tripsync_user');
  if (savedUser) {
    try {
      startApp(JSON.parse(savedUser));
    } catch {}
  }
})();
