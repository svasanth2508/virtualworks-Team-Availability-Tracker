// The helper returns a consistent result for HTTP errors and network failures.
async function api(method, url, body) {
  const options = { method, headers: {} };
  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }
  try {
    const response = await fetch(url, options);
    const data = await response.json().catch(() => null);
    return { ok: response.ok, status: response.status, data };
  } catch (_error) {
    return { ok: false, status: 0, data: { error: "Cannot reach the server. Check your connection and try again." } };
  }
}

function errorText(data) {
  if (data && typeof data.error === "string") return data.error;
  return "We couldn't save that change. Please try again.";
}

const grid = document.getElementById("members");
const message = document.getElementById("message");
const availableCount = document.getElementById("available-count");
const totalCount = document.getElementById("total-count");
const progress = document.getElementById("availability-progress");
const memberTag = document.getElementById("member-tag");
let members = [];

function showMessage(text = "", isError = false) {
  message.textContent = text;
  message.classList.toggle("is-error", isError);
  message.classList.toggle("is-visible", Boolean(text));
}

function updateCount() {
  const available = members.filter((member) => member.available === true).length;
  availableCount.textContent = String(available);
  totalCount.textContent = String(members.length);
  memberTag.textContent = `${members.length} MEMBER${members.length === 1 ? "" : "S"}`;
  progress.style.width = members.length ? `${(available / members.length) * 100}%` : "0%";
}

function makeCard(member) {
  const card = document.createElement("article");
  card.className = `card ${member.available ? "on" : "off"}`;
  card.dataset.memberId = String(member.id);

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = member.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  avatar.setAttribute("aria-hidden", "true");

  const identity = document.createElement("div");
  identity.className = "identity";
  const name = document.createElement("h3");
  name.textContent = member.name;
  const role = document.createElement("p");
  role.textContent = member.role;
  identity.append(name, role);

  const status = document.createElement("span");
  status.className = "status-pill";
  status.textContent = member.available ? "Available" : "Away";

  const top = document.createElement("div");
  top.className = "card-top";
  top.append(avatar, identity);

  const divider = document.createElement("div");
  divider.className = "card-divider";

  const controlRow = document.createElement("div");
  controlRow.className = "control-row";
  const label = document.createElement("label");
  label.className = "switch-label";
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = member.available;
  checkbox.setAttribute("role", "switch");
  checkbox.setAttribute("aria-label", `Set ${member.name} as available`);
  const track = document.createElement("span");
  track.className = "switch-track";
  track.setAttribute("aria-hidden", "true");
  label.append(checkbox, track);
  const controlText = document.createElement("span");
  controlText.className = "control-copy";
  controlText.textContent = "Available for work";
  controlRow.append(controlText, label);

  card.append(top, status, divider, controlRow);
  checkbox.addEventListener("change", () => toggle(member.id, checkbox, card, status));
  return card;
}

function render() {
  grid.replaceChildren(...members.map(makeCard));
  updateCount();
}

async function toggle(id, checkbox, card, status) {
  const wanted = checkbox.checked;
  checkbox.disabled = true;
  card.classList.add("pending");
  showMessage("Saving availability…");

  const result = await api("PATCH", `/members/${id}`, { available: wanted });
  if (result.ok && result.data && typeof result.data.available === "boolean") {
    const index = members.findIndex((member) => member.id === id);
    if (index !== -1) members[index] = result.data;
    checkbox.checked = result.data.available;
    card.classList.toggle("on", result.data.available);
    card.classList.toggle("off", !result.data.available);
    status.textContent = result.data.available ? "Available" : "Away";
    showMessage("Availability saved.");
    updateCount();
  } else {
    checkbox.checked = !wanted;
    showMessage(errorText(result.data), true);
  }
  card.classList.remove("pending");
  checkbox.disabled = false;
}

async function loadMembers() {
  showMessage("Loading team members…");
  const result = await api("GET", "/members");
  if (result.ok && Array.isArray(result.data)) {
    members = result.data;
    render();
    showMessage("");
  } else {
    showMessage(errorText(result.data), true);
    grid.replaceChildren();
  }
}

loadMembers();
