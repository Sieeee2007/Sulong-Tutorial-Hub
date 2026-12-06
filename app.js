const STORAGE_KEY = "sulong_tutorial_hub_v6_state";

const DEFAULT_ADMIN_USER = {
  fullName: "Sulong Admin",
  role: "Administrator",
  email: "admin@gmail.com",
  password: "admin123",
  verified: true
};

function createDefaultState() {
  return {
    users: [
      { ...DEFAULT_ADMIN_USER },
      {
        fullName: "Ms. Clara Reyes",
        role: "Tutor",
        email: "tutor@gmail.com",
        password: "tutor123",
        verified: true
      },
      {
        fullName: "Elena Santos",
        role: "Customer",
        email: "parent@gmail.com",
        password: "parent123",
        verified: true
      }
    ],
    parents: [
      {
        parent_id: 1,
        parent_name: "Elena Santos",
        contact_number: "0917-555-0142",
        address_details: "Sulivan, Baliwag, Bulacan"
      }
    ],
    students: [
      {
        student_id: 1,
        parent_id: 1,
        student_name: "Liam Santos",
        grade_level: "Grade 5",
        school_name: "Baliwag North Central School"
      }
    ],
    tutors: [
      {
        tutor_id: 1,
        tutor_name: "Ms. Clara Reyes",
        contact_number: "0918-555-0190",
        specialization: "Math & Science",
        hourly_rate: 350
      },
      {
        tutor_id: 2,
        tutor_name: "Mr. Marco Santos",
        contact_number: "0927-555-0177",
        specialization: "Algebra & Physics",
        hourly_rate: 400
      }
    ],
    programs: [
      {
        id: "prog-math-elem",
        level: "Grades 4 - 6",
        title: "Elementary Math Foundations",
        price: 1200,
        desc: "Fractions, decimals, word problems, and mental math speed drills."
      },
      {
        id: "prog-jhs-sci-math",
        level: "Grades 7 - 10",
        title: "Junior High Algebra & Science",
        price: 1600,
        desc: "Linear and quadratic equations, problem solving, and integrated science lab prep."
      },
      {
        id: "prog-shs-stem",
        level: "Senior High (STEM)",
        title: "Pre-Calculus & Basic Calculus",
        price: 2000,
        desc: "Functions, limits, derivatives, and analytical problem sets for STEM students."
      },
      {
        id: "prog-reading-eng",
        level: "Grades 1 - 6",
        title: "Reading Comprehension & Grammar",
        price: 1100,
        desc: "Guided reading fluency, vocabulary building, and structured paragraph writing."
      }
    ],
    batches: [
      {
        id: 101,
        batchName: "Elementary Math Foundations — Batch A",
        tutor: "Ms. Clara Reyes",
        schedule: "Sat & Sun • 9:00 AM - 11:00 AM",
        status: "Active"
      },
      {
        id: 102,
        batchName: "Junior High Algebra & Science — Batch B",
        tutor: "Mr. Marco Santos",
        schedule: "Sat & Sun • 1:00 PM - 3:00 PM",
        status: "Active"
      },
      {
        id: 103,
        batchName: "Pre-Calculus & Basic Calculus — Weekend Track",
        tutor: "Engr. Paolo Mendoza",
        schedule: "Sat • 3:30 PM - 5:30 PM",
        status: "Pending"
      }
    ],
    enrollmentRequests: [],
    enrollments: [
      {
        enrollment_id: 1,
        student_id: 1,
        package_id: "prog-math-elem",
        remaining_sessions: 8,
        balance_due: 0
      }
    ],
    tutoringSessions: [
      {
        session_id: 1,
        enrollment_id: 1,
        tutor_id: 1,
        session_date: "2026-12-12",
        attendance_status: "Scheduled",
        progress_notes: "Fractions & word problem review"
      }
    ],
    selectedProgramIds: [],
    activeUserEmail: null
  };
}

function ensureDefaultAdmin(state) {
  if (!Array.isArray(state.users)) {
    state.users = [];
  }
  state.users = state.users.filter(
    (u) => !(u && typeof u.email === "string" && u.email.toLowerCase() === "admin.sulong@gmail.com")
  );
  const existingIdx = state.users.findIndex(
    (u) => u && typeof u.email === "string" && u.email.toLowerCase() === DEFAULT_ADMIN_USER.email.toLowerCase()
  );
  if (existingIdx >= 0) {
    state.users[existingIdx] = {
      ...state.users[existingIdx],
      role: DEFAULT_ADMIN_USER.role,
      email: DEFAULT_ADMIN_USER.email,
      password: DEFAULT_ADMIN_USER.password,
      verified: true
    };
  } else {
    state.users.unshift({ ...DEFAULT_ADMIN_USER });
  }
  return state;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    return ensureDefaultAdmin({
      ...createDefaultState(),
      ...parsed
    });
  } catch (err) {
    return createDefaultState();
  }
}

const appState = loadState();

const sessionTemp = {
  pendingSignupUser: null,
  signupCode: null,
  signupExpiresAt: 0,
  resetEmail: null,
  resetCode: null,
  pendingLoginUser: null,
  tfaCode: null,
  tfaExpiresAt: 0
};

let countdownInterval = null;

const VIEWS = [
  "view-login",
  "view-signup",
  "view-verify-signup",
  "view-forgot",
  "view-2fa"
];

function saveState() {
  ensureDefaultAdmin(appState);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
}

function getActiveUser() {
  if (!appState.activeUserEmail) return null;
  return appState.users.find((u) => u.email.toLowerCase() === appState.activeUserEmail.toLowerCase()) || null;
}

function setBodyAuthMode(isAuth) {
  document.body.classList.toggle("auth-mode", isAuth);
}

function syncTabs(viewId) {
  const tabBar = document.getElementById("auth-tab-bar");
  const tabLogin = document.getElementById("tab-login");
  const tabSignup = document.getElementById("tab-signup");

  const showTabBar = viewId === "view-login" || viewId === "view-signup";
  if (tabBar) {
    tabBar.classList.toggle("hidden", !showTabBar);
  }

  const isLogin = viewId === "view-login";
  const isSignup = viewId === "view-signup";

  if (tabLogin) {
    tabLogin.classList.toggle("active", isLogin);
    tabLogin.setAttribute("aria-selected", String(isLogin));
  }
  if (tabSignup) {
    tabSignup.classList.toggle("active", isSignup);
    tabSignup.setAttribute("aria-selected", String(isSignup));
  }
}

function showView(viewId) {
  document.getElementById("portal-shell").classList.add("hidden");
  document.getElementById("auth-shell").classList.remove("hidden");
  setBodyAuthMode(true);

  VIEWS.forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.classList.toggle("hidden", id !== viewId);
    }
  });
  syncTabs(viewId);
}

function generateSixDigitCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function setAlert(elementId, message, type = "info") {
  const el = document.getElementById(elementId);
  if (!el) return;
  if (!message) {
    el.textContent = "";
    el.className = "alert-box hidden";
    return;
  }
  el.textContent = message;
  el.className = `alert-box alert-${type}`;
}

function setError(elementId, message) {
  const el = document.getElementById(elementId);
  if (!el) return;
  if (!message) {
    el.textContent = "";
    el.classList.add("hidden");
  } else {
    el.textContent = message;
    el.classList.remove("hidden");
  }
}

function togglePasswordVisibility(inputId, btnEl) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const isHidden = input.type === "password";
  input.type = isHidden ? "text" : "password";
  btnEl.textContent = isHidden ? "Hide" : "Show";
}

function startCountdown(type, durationSeconds = 120) {
  if (countdownInterval) {
    clearInterval(countdownInterval);
  }
  const expiresAt = Date.now() + durationSeconds * 1000;
  if (type === "signup") {
    sessionTemp.signupExpiresAt = expiresAt;
  } else if (type === "2fa") {
    sessionTemp.tfaExpiresAt = expiresAt;
  }

  const labelEl = document.getElementById(
    type === "signup" ? "signup-timer-text" : "tfa-timer-text"
  );

  function tick() {
    const remaining = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
    const mins = String(Math.floor(remaining / 60)).padStart(2, "0");
    const secs = String(remaining % 60).padStart(2, "0");
    if (labelEl) {
      labelEl.textContent =
        remaining > 0
          ? `Expires in ${mins}:${secs}`
          : "Code expired — click Resend code";
    }
    if (remaining <= 0) {
      clearInterval(countdownInterval);
    }
  }

  tick();
  countdownInterval = setInterval(tick, 1000);
}

// =====================================================================
// LOG IN & 2FA
// =====================================================================
function handleLogin(event) {
  event.preventDefault();
  setAlert("login-alert", "");
  setError("login-email-error", "");
  setError("login-password-error", "");

  const email = document.getElementById("login-email").value.trim().toLowerCase();
  const password = document.getElementById("login-password").value;
  const remember = document.getElementById("login-remember").checked;

  let isValid = true;
  if (!email) {
    setError("login-email-error", "Email address is required.");
    isValid = false;
  } else if (!isValidEmail(email)) {
    setError("login-email-error", "Enter a valid email address.");
    isValid = false;
  }

  if (!password) {
    setError("login-password-error", "Password is required.");
    isValid = false;
  }

  if (!isValid) return;

  if (remember) {
    localStorage.setItem("sulong_v6_remembered_email", email);
  } else {
    localStorage.removeItem("sulong_v6_remembered_email");
  }

  const matchedUser = appState.users.find((u) => u.email.toLowerCase() === email);
  if (!matchedUser) {
    setAlert("login-alert", "No account found with that email. Use Create Account first.", "error");
    return;
  }
  if (matchedUser.password !== password) {
    setAlert("login-alert", "Incorrect password.", "error");
    return;
  }
  if (!matchedUser.verified) {
    setAlert("login-alert", "Account is not verified yet.", "error");
    return;
  }

  sessionTemp.pendingLoginUser = { ...matchedUser };
  sessionTemp.tfaCode = generateSixDigitCode();

  document.getElementById("tfa-user-email").textContent = matchedUser.email;
  document.getElementById("demo-2fa-code").textContent = sessionTemp.tfaCode;
  document.getElementById("tfa-code-input").value = "";
  setError("tfa-code-error", "");
  setAlert("tfa-alert", "2FA code generated for this login attempt.", "info");
  startCountdown("2fa", 120);
  showView("view-2fa");
}

function handleVerify2FA(event) {
  event.preventDefault();
  setError("tfa-code-error", "");
  setAlert("tfa-alert", "");

  const codeInput = document.getElementById("tfa-code-input").value.trim();
  if (!/^\d{6}$/.test(codeInput)) {
    setError("tfa-code-error", "Enter a 6-digit code.");
    return;
  }
  if (Date.now() > sessionTemp.tfaExpiresAt) {
    setAlert("tfa-alert", "2FA code expired. Click Resend code.", "error");
    return;
  }
  if (codeInput !== sessionTemp.tfaCode) {
    setError("tfa-code-error", "Incorrect 2FA code.");
    return;
  }

  if (countdownInterval) clearInterval(countdownInterval);
  const loggedInUser = { ...sessionTemp.pendingLoginUser };
  sessionTemp.pendingLoginUser = null;
  sessionTemp.tfaCode = null;

  appState.activeUserEmail = loggedInUser.email;
  saveState();

  const landingRole = loggedInUser.role === "Administrator" ? "Administrator" : "Customer";
  openPortalLanding(landingRole);
}

function cancelToLogin() {
  if (countdownInterval) clearInterval(countdownInterval);
  sessionTemp.pendingLoginUser = null;
  sessionTemp.tfaCode = null;
  showView("view-login");
}

// =====================================================================
// CREATE ACCOUNT & EMAIL VERIFICATION
// =====================================================================
function handleSignup(event) {
  event.preventDefault();
  setAlert("signup-alert", "");
  setError("signup-name-error", "");
  setError("signup-role-error", "");
  setError("signup-email-error", "");
  setError("signup-password-error", "");
  setError("signup-confirm-error", "");

  const fullName = document.getElementById("signup-name").value.trim();
  const role = document.getElementById("signup-role").value;
  const email = document.getElementById("signup-email").value.trim().toLowerCase();
  const password = document.getElementById("signup-password").value;
  const confirm = document.getElementById("signup-confirm").value;

  let isValid = true;
  if (!fullName) {
    setError("signup-name-error", "Full name is required.");
    isValid = false;
  }
  if (!role) {
    setError("signup-role-error", "Account role is required.");
    isValid = false;
  }
  if (!email) {
    setError("signup-email-error", "Email address is required.");
    isValid = false;
  } else if (!isValidEmail(email)) {
    setError("signup-email-error", "Enter a valid email address.");
    isValid = false;
  } else if (appState.users.some((u) => u.email.toLowerCase() === email)) {
    setError("signup-email-error", "An account with this email already exists.");
    isValid = false;
  }
  if (!password || password.length < 6) {
    setError("signup-password-error", "Password must be at least 6 characters.");
    isValid = false;
  }
  if (password !== confirm) {
    setError("signup-confirm-error", "Passwords do not match.");
    isValid = false;
  }

  if (!isValid) return;

  sessionTemp.pendingSignupUser = {
    fullName,
    role,
    email,
    password,
    verified: false
  };
  sessionTemp.signupCode = generateSixDigitCode();

  document.getElementById("verify-signup-email").textContent = email;
  document.getElementById("demo-signup-code").textContent = sessionTemp.signupCode;
  document.getElementById("signup-code-input").value = "";
  setError("signup-code-error", "");
  setAlert("verify-signup-alert", "Verification code generated.", "info");
  startCountdown("signup", 120);
  showView("view-verify-signup");
}

function handleVerifySignup(event) {
  event.preventDefault();
  setError("signup-code-error", "");
  setAlert("verify-signup-alert", "");

  const codeInput = document.getElementById("signup-code-input").value.trim();
  if (!/^\d{6}$/.test(codeInput)) {
    setError("signup-code-error", "Enter a 6-digit code.");
    return;
  }
  if (Date.now() > sessionTemp.signupExpiresAt) {
    setAlert("verify-signup-alert", "Verification code expired. Click Resend code.", "error");
    return;
  }
  if (codeInput !== sessionTemp.signupCode) {
    setError("signup-code-error", "Incorrect verification code.");
    return;
  }

  if (countdownInterval) clearInterval(countdownInterval);
  const createdUser = { ...sessionTemp.pendingSignupUser, verified: true };
  appState.users.push(createdUser);
  saveState();

  sessionTemp.pendingSignupUser = null;
  sessionTemp.signupCode = null;

  document.getElementById("signup-form").reset();
  document.getElementById("login-email").value = createdUser.email;
  document.getElementById("login-password").value = "";
  showView("view-login");
  setAlert("login-alert", `Account created for ${createdUser.email}. Log in to continue.`, "success");
}

// =====================================================================
// FORGOT PASSWORD
// =====================================================================
function openForgotPassword() {
  setAlert("forgot-alert", "");
  setError("forgot-email-error", "");
  document.getElementById("forgot-reset-section").classList.add("hidden");
  document.getElementById("forgot-request-form").reset();
  document.getElementById("forgot-reset-form").reset();
  const currentLoginEmail = document.getElementById("login-email").value.trim();
  if (currentLoginEmail) {
    document.getElementById("forgot-email").value = currentLoginEmail;
  }
  showView("view-forgot");
}

function handleForgotRequest(event) {
  event.preventDefault();
  setAlert("forgot-alert", "");
  setError("forgot-email-error", "");

  const email = document.getElementById("forgot-email").value.trim().toLowerCase();
  if (!email || !isValidEmail(email)) {
    setError("forgot-email-error", "Enter a valid email address.");
    return;
  }

  const user = appState.users.find((u) => u.email.toLowerCase() === email);
  if (!user) {
    setError("forgot-email-error", "Email not found in registered accounts.");
    return;
  }

  sessionTemp.resetEmail = user.email;
  sessionTemp.resetCode = generateSixDigitCode();
  document.getElementById("demo-reset-code").textContent = sessionTemp.resetCode;
  document.getElementById("forgot-reset-section").classList.remove("hidden");
  setAlert("forgot-alert", `Reset code generated for ${user.email}.`, "info");
}

function handlePasswordReset(event) {
  event.preventDefault();
  setAlert("forgot-alert", "");
  setError("reset-code-error", "");
  setError("new-password-error", "");
  setError("confirm-new-password-error", "");

  const codeInput = document.getElementById("reset-code-input").value.trim();
  const newPass = document.getElementById("new-password-input").value;
  const confirmPass = document.getElementById("confirm-new-password-input").value;

  let isValid = true;
  if (!/^\d{6}$/.test(codeInput)) {
    setError("reset-code-error", "Enter a 6-digit code.");
    isValid = false;
  } else if (codeInput !== sessionTemp.resetCode) {
    setError("reset-code-error", "Incorrect reset code.");
    isValid = false;
  }

  if (!newPass || newPass.length < 6) {
    setError("new-password-error", "Password must be at least 6 characters.");
    isValid = false;
  }
  if (newPass !== confirmPass) {
    setError("confirm-new-password-error", "Passwords do not match.");
    isValid = false;
  }

  if (!isValid) return;

  const target = appState.users.find((u) => u.email.toLowerCase() === sessionTemp.resetEmail.toLowerCase());
  if (target) {
    target.password = newPass;
    saveState();
  }

  const savedEmail = sessionTemp.resetEmail;
  sessionTemp.resetEmail = null;
  sessionTemp.resetCode = null;
  showView("view-login");
  document.getElementById("login-email").value = savedEmail;
  document.getElementById("login-password").value = "";
  setAlert("login-alert", "Password updated. Log in with your new password.", "success");
}

function autofillCode(kind) {
  if (kind === "signup" && sessionTemp.signupCode) {
    document.getElementById("signup-code-input").value = sessionTemp.signupCode;
    setError("signup-code-error", "");
  } else if (kind === "reset" && sessionTemp.resetCode) {
    document.getElementById("reset-code-input").value = sessionTemp.resetCode;
    setError("reset-code-error", "");
  } else if (kind === "2fa" && sessionTemp.tfaCode) {
    document.getElementById("tfa-code-input").value = sessionTemp.tfaCode;
    setError("tfa-code-error", "");
  }
}

function resendCode(kind) {
  if (kind === "signup" && sessionTemp.pendingSignupUser) {
    sessionTemp.signupCode = generateSixDigitCode();
    document.getElementById("demo-signup-code").textContent = sessionTemp.signupCode;
    document.getElementById("signup-code-input").value = "";
    setAlert("verify-signup-alert", "New verification code generated.", "info");
    startCountdown("signup", 120);
  } else if (kind === "2fa" && sessionTemp.pendingLoginUser) {
    sessionTemp.tfaCode = generateSixDigitCode();
    document.getElementById("demo-2fa-code").textContent = sessionTemp.tfaCode;
    document.getElementById("tfa-code-input").value = "";
    setAlert("tfa-alert", "New 2FA code generated.", "info");
    startCountdown("2fa", 120);
  }
}

// =====================================================================
// PORTAL LANDING PAGES: ADMIN DASHBOARD & CUSTOMER LANDING PAGE
// =====================================================================
function openAuthModal(viewId = "view-login") {
  showView(viewId);
}

function openGuestCustomerLanding() {
  document.getElementById("auth-shell").classList.add("hidden");
  document.getElementById("portal-shell").classList.remove("hidden");
  setBodyAuthMode(false);

  document.getElementById("portal-role-switcher").classList.add("hidden");
  document.getElementById("portal-user-meta").classList.add("hidden");
  document.getElementById("portal-auth-actions").classList.remove("hidden");
  document.getElementById("portal-mode-badge").textContent = "Customer Landing Page";

  document.getElementById("admin-landing").classList.add("hidden");
  document.getElementById("customer-landing").classList.remove("hidden");
  renderCustomerLanding();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openPortalLanding(roleView) {
  const user = getActiveUser();
  if (!user) {
    openGuestCustomerLanding();
    return;
  }

  document.getElementById("auth-shell").classList.add("hidden");
  document.getElementById("portal-shell").classList.remove("hidden");
  setBodyAuthMode(false);

  document.getElementById("portal-auth-actions").classList.add("hidden");
  document.getElementById("portal-user-meta").classList.remove("hidden");
  document.getElementById("topbar-user-name").textContent = user.fullName;
  document.getElementById("topbar-user-role").textContent = user.role;

  switchPortalRole(roleView);
}

function switchPortalRole(roleView) {
  const user = getActiveUser();
  const isAdminUser = user && user.role === "Administrator";
  const switcher = document.getElementById("portal-role-switcher");
  if (switcher) {
    switcher.classList.toggle("hidden", !isAdminUser);
  }

  const isAdminView = roleView === "Administrator" && isAdminUser;

  const adminBtn = document.getElementById("switch-admin-btn");
  const customerBtn = document.getElementById("switch-customer-btn");
  if (adminBtn) adminBtn.classList.toggle("active", isAdminView);
  if (customerBtn) customerBtn.classList.toggle("active", !isAdminView);

  document.getElementById("admin-landing").classList.toggle("hidden", !isAdminView);
  document.getElementById("customer-landing").classList.toggle("hidden", isAdminView);

  document.getElementById("portal-mode-badge").textContent = isAdminView
    ? "Admin Dashboard"
    : "Customer Landing Page";

  if (isAdminView) {
    renderAdminDashboard();
  } else {
    renderCustomerLanding();
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Admin Dashboard Functions
function renderAdminDashboard() {
  const user = getActiveUser();
  if (!user) return;

  document.getElementById("admin-welcome-name").textContent = user.fullName;
  document.getElementById("admin-info-name").textContent = user.fullName;
  document.getElementById("admin-info-email").textContent = user.email;

  const approvedStudents = appState.enrollmentRequests
    .filter((r) => r.status === "Approved")
    .reduce((sum, r) => sum + r.programTitles.length, 0);

  document.getElementById("kpi-students").textContent = String(approvedStudents);
  document.getElementById("kpi-accounts").textContent = String(appState.users.length);
  document.getElementById("kpi-sessions").textContent = String(appState.batches.length);
  document.getElementById("kpi-requests").textContent = String(appState.enrollmentRequests.length);

  renderAdminBatchesTable();
  renderAdminRequestsTable();
}

function renderAdminBatchesTable() {
  const tbody = document.getElementById("admin-sessions-tbody");
  tbody.innerHTML = "";

  if (appState.batches.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty-state-text">No tutorial batches added yet.</td></tr>`;
    return;
  }

  appState.batches.forEach((batch) => {
    const tr = document.createElement("tr");
    const badgeClass = batch.status === "Active" ? "status-active" : "status-pending";
    const nextLabel = batch.status === "Active" ? "Set Pending" : "Set Active";

    tr.innerHTML = `
      <td><strong>${escapeHtml(batch.batchName)}</strong></td>
      <td>${escapeHtml(batch.tutor)}</td>
      <td>${escapeHtml(batch.schedule)}</td>
      <td><span class="status-badge ${badgeClass}">${escapeHtml(batch.status)}</span></td>
      <td>
        <div class="row-actions">
          <button type="button" class="btn btn-outline btn-sm" onclick="toggleBatchStatus(${batch.id})">
            ${nextLabel}
          </button>
          <button type="button" class="btn btn-danger-outline btn-sm" onclick="deleteBatch(${batch.id})">
            Delete
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function handleAddBatch(event) {
  event.preventDefault();
  setAlert("admin-toast", "");

  const batchName = document.getElementById("batch-name-input").value.trim();
  const tutor = document.getElementById("batch-tutor-input").value.trim();
  const schedule = document.getElementById("batch-schedule-input").value.trim();
  const status = document.getElementById("batch-status-select").value;

  if (!batchName || !tutor || !schedule) {
    setAlert("admin-toast", "Fill out Batch / Subject, Assigned Tutor, and Schedule.", "error");
    return;
  }

  appState.batches.unshift({
    id: Date.now(),
    batchName,
    tutor,
    schedule,
    status
  });
  saveState();

  document.getElementById("add-batch-form").reset();
  renderAdminDashboard();
  setAlert("admin-toast", `Added batch "${batchName}".`, "success");
}

function toggleBatchStatus(batchId) {
  const batch = appState.batches.find((b) => b.id === batchId);
  if (!batch) return;
  batch.status = batch.status === "Active" ? "Pending" : "Active";
  saveState();
  renderAdminDashboard();
  setAlert("admin-toast", `Updated "${batch.batchName}" to ${batch.status}.`, "info");
}

function deleteBatch(batchId) {
  appState.batches = appState.batches.filter((b) => b.id !== batchId);
  saveState();
  renderAdminDashboard();
  setAlert("admin-toast", "Batch removed.", "info");
}

function handleAddProgram(event) {
  event.preventDefault();
  setAlert("admin-toast", "");

  const level = document.getElementById("program-level-input").value.trim();
  const title = document.getElementById("program-title-input").value.trim();
  const priceRaw = Number(document.getElementById("program-price-input").value);
  const desc = document.getElementById("program-desc-input").value.trim();

  if (!level || !title || !priceRaw || priceRaw <= 0 || !desc) {
    setAlert("admin-toast", "Complete all program fields with a valid positive monthly fee.", "error");
    return;
  }

  const newProgram = {
    id: `prog-${Date.now()}`,
    level,
    title,
    price: Math.round(priceRaw),
    desc
  };

  appState.programs.push(newProgram);
  saveState();

  document.getElementById("add-program-form").reset();
  renderAdminDashboard();
  setAlert("admin-toast", `Published "${title}" to the Customer Landing Page.`, "success");
}

function renderAdminRequestsTable() {
  const tbody = document.getElementById("admin-requests-tbody");
  tbody.innerHTML = "";

  if (appState.enrollmentRequests.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty-state-text">No enrollment requests submitted yet.</td></tr>`;
    return;
  }

  appState.enrollmentRequests.forEach((req) => {
    const tr = document.createElement("tr");
    const statusLower = req.status.toLowerCase();
    const badgeClass =
      statusLower === "approved"
        ? "status-approved"
        : statusLower === "declined"
        ? "status-declined"
        : "status-pending";

    tr.innerHTML = `
      <td>
        <strong>${escapeHtml(req.customerName)}</strong><br />
        <small>${escapeHtml(req.customerEmail)}</small>
      </td>
      <td>${escapeHtml(req.programTitles.join(", "))}</td>
      <td>₱${Number(req.total).toLocaleString()}</td>
      <td><span class="status-badge ${badgeClass}">${escapeHtml(req.status)}</span></td>
      <td>
        <div class="row-actions">
          <button type="button" class="btn btn-outline btn-sm" onclick="updateRequestStatus(${req.id}, 'Approved')">
            Approve
          </button>
          <button type="button" class="btn btn-danger-outline btn-sm" onclick="updateRequestStatus(${req.id}, 'Declined')">
            Decline
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function updateRequestStatus(requestId, nextStatus) {
  const req = appState.enrollmentRequests.find((r) => r.id === requestId);
  if (!req) return;
  req.status = nextStatus;

  if (nextStatus === "Approved" && !req._provisioned) {
    req._provisioned = true;
    const nextParentId = (appState.parents || []).length + 1;
    appState.parents.push({
      parent_id: nextParentId,
      parent_name: req.customerName,
      contact_number: req.contactInfo || "N/A",
      address_details: req.customerEmail
    });
    const nextStudentId = (appState.students || []).length + 1;
    appState.students.push({
      student_id: nextStudentId,
      parent_id: nextParentId,
      student_name: req.studentName || "Enrolled Student",
      grade_level: req.gradeLevel || "General",
      school_name: "Sulong Hub"
    });
    const progId = (req.programIds && req.programIds[0]) || (appState.programs[0] && appState.programs[0].id) || "prog-math-elem";
    appState.enrollments.push({
      enrollment_id: (appState.enrollments || []).length + 1,
      student_id: nextStudentId,
      package_id: progId,
      remaining_sessions: 8,
      balance_due: req.total || 0
    });
  }

  saveState();
  renderAdminDashboard();
  setAlert("admin-toast", `Request #${requestId} marked as ${nextStatus}.`, "info");
}

// Customer Landing Page Functions
function syncCustomerLevelFilter() {
  const selectEl = document.getElementById("customer-program-filter");
  if (!selectEl) return;
  const previous = selectEl.value || "ALL";
  const levels = Array.from(
    new Set(appState.programs.map((p) => String(p.level || "").trim()).filter(Boolean))
  );
  selectEl.innerHTML = `<option value="ALL">All Levels</option>`;
  levels.forEach((lvl) => {
    const opt = document.createElement("option");
    opt.value = lvl;
    opt.textContent = lvl;
    selectEl.appendChild(opt);
  });
  if (levels.includes(previous)) {
    selectEl.value = previous;
  } else {
    selectEl.value = "ALL";
  }
}

function renderCustomerBatchesTable() {
  const tbody = document.getElementById("customer-batches-tbody");
  if (!tbody) return;
  tbody.innerHTML = "";

  if (appState.batches.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="empty-state-text">No tutorial schedules posted yet.</td></tr>`;
    return;
  }

  appState.batches.forEach((batch) => {
    const badgeClass = batch.status === "Active" ? "status-active" : "status-pending";
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${escapeHtml(batch.batchName)}</strong></td>
      <td>${escapeHtml(batch.tutor)}</td>
      <td>${escapeHtml(batch.schedule)}</td>
      <td><span class="status-badge ${badgeClass}">${escapeHtml(batch.status)}</span></td>
    `;
    tbody.appendChild(tr);
  });
}

function renderCustomerLanding() {
  const user = getActiveUser();

  document.getElementById("customer-welcome-name").textContent = user ? user.fullName : "Guest Student";
  document.getElementById("customer-info-name").textContent = user ? user.fullName : "Not signed in (Guest)";
  document.getElementById("customer-info-email").textContent = user ? user.email : "Sign in to link requests";
  document.getElementById("customer-info-role").textContent = user ? user.role : "Visitor";

  // Keep only IDs of programs that still exist
  const validIds = new Set(appState.programs.map((p) => p.id));
  appState.selectedProgramIds = appState.selectedProgramIds.filter((id) => validIds.has(id));

  syncCustomerLevelFilter();

  const searchInput = document.getElementById("customer-program-search");
  const filterSelect = document.getElementById("customer-program-filter");
  const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
  const selectedLevel = filterSelect ? filterSelect.value : "ALL";

  const filteredPrograms = appState.programs.filter((prog) => {
    const matchesLevel = selectedLevel === "ALL" || prog.level === selectedLevel;
    const haystack = `${prog.level} ${prog.title} ${prog.desc}`.toLowerCase();
    const matchesQuery = !query || haystack.includes(query);
    return matchesLevel && matchesQuery;
  });

  const listEl = document.getElementById("customer-programs-list");
  listEl.innerHTML = "";

  if (appState.programs.length === 0) {
    listEl.innerHTML = `<p class="empty-state-text">No tutorial programs published yet. An administrator can publish programs from the Admin Dashboard.</p>`;
  } else if (filteredPrograms.length === 0) {
    listEl.innerHTML = `<p class="empty-state-text">No programs match your current search or level filter.</p>`;
  } else {
    filteredPrograms.forEach((prog) => {
      const isSelected = appState.selectedProgramIds.includes(prog.id);
      const card = document.createElement("article");
      card.className = "program-card";
      card.innerHTML = `
        <div>
          <span class="program-level">${escapeHtml(prog.level)}</span>
          <h3 class="program-title">${escapeHtml(prog.title)}</h3>
          <p class="program-desc">${escapeHtml(prog.desc)}</p>
        </div>
        <div class="program-footer">
          <div class="program-price">₱${Number(prog.price).toLocaleString()} <small>/ mo</small></div>
          <button
            type="button"
            class="btn btn-sm ${isSelected ? "btn-outline" : "btn-gold"}"
            onclick="toggleSelectProgram('${escapeAttr(prog.id)}')"
          >
            ${isSelected ? "Selected" : "Select Program"}
          </button>
        </div>
      `;
      listEl.appendChild(card);
    });
  }

  renderCustomerBatchesTable();
  renderSelectedProgramsSummary();
  renderCustomerSubmittedRequests(user ? user.email : null);
}

function toggleSelectProgram(programId) {
  const idx = appState.selectedProgramIds.indexOf(programId);
  if (idx >= 0) {
    appState.selectedProgramIds.splice(idx, 1);
  } else {
    appState.selectedProgramIds.push(programId);
  }
  saveState();
  renderCustomerLanding();
}

function renderSelectedProgramsSummary() {
  const container = document.getElementById("selected-programs-list");
  const totalEl = document.getElementById("selected-total-price");
  container.innerHTML = "";

  const chosen = appState.programs.filter((p) => appState.selectedProgramIds.includes(p.id));
  if (chosen.length === 0) {
    container.innerHTML = `<p class="empty-state-text">No programs selected.</p>`;
    totalEl.textContent = "₱0";
    return;
  }

  let total = 0;
  chosen.forEach((item) => {
    total += Number(item.price) || 0;
    const row = document.createElement("div");
    row.className = "selected-item";
    row.innerHTML = `
      <div>
        <strong>${escapeHtml(item.title)}</strong>
        <span>${escapeHtml(item.level)} • ₱${Number(item.price).toLocaleString()}/mo</span>
      </div>
      <button type="button" class="remove-chip-btn" onclick="toggleSelectProgram('${escapeAttr(item.id)}')">
        Remove
      </button>
    `;
    container.appendChild(row);
  });

  totalEl.textContent = `₱${total.toLocaleString()}`;
}

function confirmCustomerBooking() {
  const user = getActiveUser();
  setAlert("customer-toast", "");

  const chosen = appState.programs.filter((p) => appState.selectedProgramIds.includes(p.id));
  if (chosen.length === 0) {
    setAlert("customer-toast", "Select at least one program before submitting a request.", "error");
    return;
  }

  if (!user) {
    setAlert("customer-toast", "Please log in or create a customer account to submit your enrollment request.", "info");
    return;
  }

  const studentNameInput = document.getElementById("customer-student-name");
  const gradeLevelInput = document.getElementById("customer-grade-level");
  const contactInput = document.getElementById("customer-contact-input");

  const studentName = (studentNameInput ? studentNameInput.value.trim() : "") || "Student";
  const gradeLevel = (gradeLevelInput ? gradeLevelInput.value.trim() : "") || "Unspecified Grade";
  const contactInfo = (contactInput ? contactInput.value.trim() : "") || "Not provided";

  const total = chosen.reduce((sum, p) => sum + (Number(p.price) || 0), 0);
  const newRequest = {
    id: Date.now(),
    customerName: user.fullName,
    customerEmail: user.email,
    studentName,
    gradeLevel,
    contactInfo,
    programIds: chosen.map((p) => p.id),
    programTitles: chosen.map((p) => p.title),
    total,
    status: "Pending",
    submittedAt: new Date().toLocaleString()
  };

  appState.enrollmentRequests.unshift(newRequest);
  appState.selectedProgramIds = [];
  saveState();

  if (studentNameInput) studentNameInput.value = "";
  if (gradeLevelInput) gradeLevelInput.value = "";
  if (contactInput) contactInput.value = "";

  renderCustomerLanding();
  setAlert("customer-toast", "Enrollment request submitted for review.", "success");
}

function renderCustomerSubmittedRequests(email) {
  const container = document.getElementById("customer-submitted-requests");
  container.innerHTML = "";

  if (!email) {
    container.innerHTML = `<p class="empty-state-text">Log in to view and manage your submitted requests.</p>`;
    return;
  }

  const mine = appState.enrollmentRequests.filter(
    (r) => r.customerEmail.toLowerCase() === email.toLowerCase()
  );

  if (mine.length === 0) {
    container.innerHTML = `<p class="empty-state-text">No submitted requests yet.</p>`;
    return;
  }

  mine.forEach((req) => {
    const card = document.createElement("div");
    card.className = "submitted-request-card";
    card.innerHTML = `
      <strong>${escapeHtml(req.programTitles.join(", "))}</strong>
      <span>₱${Number(req.total).toLocaleString()}/mo • Status: ${escapeHtml(req.status)}</span>
    `;
    container.appendChild(card);
  });
}

function handleLogout() {
  appState.activeUserEmail = null;
  saveState();
  document.getElementById("login-form").reset();
  const remembered = localStorage.getItem("sulong_v6_remembered_email");
  if (remembered) {
    document.getElementById("login-email").value = remembered;
    document.getElementById("login-remember").checked = true;
  }
  showView("view-login");
  setAlert("login-alert", "Logged out.", "info");
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeAttr(value) {
  return String(value ?? "").replace(/'/g, "\'");
}

window.addEventListener("DOMContentLoaded", () => {
  const remembered = localStorage.getItem("sulong_v6_remembered_email");
  if (remembered) {
    document.getElementById("login-email").value = remembered;
    document.getElementById("login-remember").checked = true;
  }

  const activeUser = getActiveUser();
  if (activeUser) {
    openPortalLanding(activeUser.role === "Administrator" ? "Administrator" : "Customer");
  } else {
    setBodyAuthMode(true);
    showView("view-login");
  }
});
