const SUPABASE_URL = "https://yibthlggmnqgzdqmxwhq.supabase.co";
const SUPABASE_KEY = "sb_publishable_Zy7VHR8OfQuSQwJvBNxM1g_oOBhkCgC";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY,
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true
    }
  }
);

const SERVICES = [
  "Building Construction",
  "Welding & Fabrication",
  "Electrical Services",
  "Plumbing",
  "Carpentry",
  "Painting & POP",
  "Tiling",
  "Cleaning Services",
  "Landscaping",
  "Repairs & Maintenance",
  "Architecture & Engineering"
];

const icons = ["🏗️","🛠️","⚡","🚰","🪚","🎨","🧱","🧹","🌿","🔧","📐"];
const $ = s => document.querySelector(s);

const read = key => {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]");
  } catch {
    return [];
  }
};

const write = (key, value) =>
  localStorage.setItem(key, JSON.stringify(value));

const categories = $("#categories");

categories.innerHTML = SERVICES.map((s, i) =>
  `<button class="category" data-service="${s}">
    <span>${icons[i]}</span>${s}
  </button>`
).join("");

["#jobService", "#workerTrade"].forEach(sel => {
  $(sel).innerHTML =
    '<option value="">Choose a service</option>' +
    SERVICES.map(s => `<option value="${s}">${s}</option>`).join("");
});

function show(view) {
  document.querySelectorAll(".view").forEach(v =>
    v.classList.toggle("active", v.id === view)
  );

  document.querySelectorAll(".tab").forEach(t =>
    t.classList.toggle("active", t.dataset.view === view)
  );

  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-view]").forEach(b =>
  b.addEventListener("click", () => show(b.dataset.view))
);

document.querySelectorAll("[data-go]").forEach(b =>
  b.addEventListener("click", () => show(b.dataset.go))
);

categories.addEventListener("click", e => {
  const b = e.target.closest("[data-service]");
  if (!b) return;
  $("#jobService").value = b.dataset.service;
  show("client");
});

function message(selector, text) {
  $(selector).textContent = text;
}

async function submitPendingRegistration() {
  const pending = localStorage.getItem("asw_pending_registration");
  if (!pending) return;

  const { data: { session } } = await supabaseClient.auth.getSession();
  if (!session) return;

  const item = JSON.parse(pending);
  let result;

  if (item.type === "client") {
    result = await supabaseClient.from("jobs").insert({
      client_id: session.user.id,
      service_type: item.service,
      description: item.description,
      location: item.location,
      status: "pending"
    });
  } else if (item.type === "worker") {
    result = await supabaseClient.from("worker_profiles").insert({
      id: session.user.id,
      display_name: item.name,
      trade: item.trade,
      description: item.description,
      years_experience: item.experience,
      approval_status: "pending"
    });
  }

  if (result?.error) {
    console.error(result.error);
    message(
      item.type === "client" ? "#jobMessage" : "#workerMessage",
      "Your email is confirmed, but your submission needs attention: " + result.error.message
    );
    return;
  }

  localStorage.removeItem("asw_pending_registration");

  message(
    item.type === "client" ? "#jobMessage" : "#workerMessage",
    item.type === "client"
      ? "Your email is confirmed and your service request has been submitted."
      : "Your email is confirmed. Your worker application is awaiting owner review."
  );
}

async function registerAccount(form, type) {
  const f = new FormData(form);
  const email = String(f.get("email") || "").trim();
  const password = String(f.get("password") || "");

  const item = type === "client"
    ? {
        type,
        service: f.get("service"),
        location: f.get("location"),
        description: f.get("description")
      }
    : {
        type,
        name: f.get("name"),
        trade: f.get("trade"),
        description: f.get("bio"),
        experience: f.get("experience"),
        location: f.get("location")
      };

  const output = type === "client" ? "#jobMessage" : "#workerMessage";

  message(output, "Creating your account...");

  const { data, error } = await supabaseClient.auth.signUp({
    email,
    password,
    options: {emailRedirectTo: "https://aswambai-construction-connect.netlify.app/",
      data: {
        full_name: f.get("name"),
        phone: f.get("phone"),
        account_type: type
      }
    }
  });

  if (error) {
    message(output, "Registration failed: " + error.message);
    return;
  }

  localStorage.setItem("asw_pending_registration", JSON.stringify(item));

  if (data.session) {
    await submitPendingRegistration();
  } else {
    message(
      output,
      "Account created. Please check your email and confirm your email address. Return to this website after confirmation to complete your submission."
    );
  }

  form.reset();
}

$("#workerForm").addEventListener("submit", async e => {
  e.preventDefault();
  await registerAccount(e.target, "worker");
});

$("#jobForm").addEventListener("submit", async e => {
  e.preventDefault();
  await registerAccount(e.target, "client");
});

function renderAdmin() {
  const apps = read("asw_apps");
  const jobs = read("asw_jobs");

  const pending = apps.filter(a =>
    a.status === "Pending owner review"
  ).length;

  $("#stats").innerHTML = [
    ["Pending", pending],
    ["Approved", apps.filter(a => a.status === "Approved").length],
    ["Rejected", apps.filter(a => a.status === "Rejected").length]
  ].map(([n, v]) =>
    `<div class="stat"><b>${v}</b><span>${n}</span></div>`
  ).join("");

  $("#applications").innerHTML = apps.length
    ? apps.map(a => `
      <article class="record">
        <strong>${esc(a.name)}</strong>
        <p>${esc(a.trade)} · ${esc(a.location)}</p>
        <p>${esc(a.phone)}</p>
        <p>${esc(a.bio)}</p>
      </article>
    `).join("")
    : '<div class="empty">No demo worker applications.</div>';

  $("#jobs").innerHTML = jobs.length
    ? jobs.map(j => `
      <article class="record">
        <strong>${esc(j.service)} — ${esc(j.name)}</strong>
        <p>${esc(j.location)} · ${esc(j.phone)}</p>
        <p>${esc(j.description)}</p>
      </article>
    `).join("")
    : '<div class="empty">No demo job requests.</div>';
}

function esc(v) {
  return String(v ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

$("#applications").addEventListener("click", () => {});
$("#clearDemo").addEventListener("click", () => {
  if (confirm("Delete old demo data stored in this browser?")) {
    localStorage.removeItem("asw_apps");
    localStorage.removeItem("asw_jobs");
    renderAdmin();
  }
});

renderAdmin();

supabaseClient.auth.onAuthStateChange(async (event, session) => {
  if (event === "SIGNED_IN" && session) {
    try {
      await submitPendingRegistration();
    } catch (error) {
      console.error("Registration recovery error:", error);
    }
  }
});

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () =>
    navigator.serviceWorker.register("./sw.js").catch(() => {})
  );
}$("#loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const form = e.currentTarget;
  const message = $("#loginMessage");
  const formData = new FormData(form);

  message.textContent = "Signing in...";

  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email: formData.get("email"),
    password: formData.get("password")
  });

  if (error) {
    message.textContent = error.message;
    return;
  }

  message.textContent = "Welcome back! You are signed in successfully.";
});

