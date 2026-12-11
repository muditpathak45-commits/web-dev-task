const users = [
  { id: 1, name: "Mudit Pathak", email: "MuditPathak@gmail.com", status: "Active" },
  { id: 2, name: "Aman Sharma", email: "aman@gmail.com", status: "Active" },
  { id: 3, name: "Ram", email: "ram@gmail.com", status: "Inactive" },
  { id: 4, name: "Vrinda", email: "vrinda@gmail.com", status: "Active" },
  { id: 5, name: "Rohit", email: "rohit@gmail.com", status: "Inactive" },
  { id: 6, name: "Ramesh", email: "ramesh@gmail.com", status: "Active" },
];
const getEl = (id) => document.getElementById(id);

function renderTable() {
  const tbody = getEl("userTableBody");
  const searchBox = getEl("searchUser");
  if (!tbody) return;

  const term = searchBox ? searchBox.value.trim().toLowerCase() : "";

  const matches = users.filter(function (user) {
    return (
      user.name.toLowerCase().includes(term) ||
      user.email.toLowerCase().includes(term)
    );
  });

  tbody.innerHTML = "";

  if (matches.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.className = "text-center text-muted py-4";
    cell.textContent = "No users found.";
    row.appendChild(cell);
    tbody.appendChild(row);
    return;
  }

  matches.forEach(function (user) {
    const row = document.createElement("tr");

    const nameCell = document.createElement("td");
    nameCell.textContent = user.name;

    const emailCell = document.createElement("td");
    emailCell.textContent = user.email;

    const statusCell = document.createElement("td");
    statusCell.className = "status-column";
    const statusControl = document.createElement("div");
    const statusLabel = document.createElement("span");
    const statusButton = document.createElement("button");
    const isActive = user.status === "Active";
    statusControl.className = "user-status-control";
    statusLabel.className = isActive
      ? "user-status-label user-status-label-active"
      : "user-status-label user-status-label-inactive";
    statusLabel.textContent = user.status;
    statusButton.type = "button";
    statusButton.className = "user-status-switch";
    statusButton.dataset.action = "status";
    statusButton.dataset.id = user.id;
    statusButton.setAttribute("role", "switch");
    statusButton.setAttribute("aria-checked", String(isActive));
    statusButton.setAttribute(
      "aria-label",
      `Change ${user.name}'s status from ${user.status}`,
    );
    statusControl.append(statusLabel, statusButton);
    statusCell.appendChild(statusControl);

    const actionCell = document.createElement("td");
    actionCell.className = "action-column";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn btn-sm edit-btn";
    editBtn.dataset.action = "edit";
    editBtn.dataset.id = user.id;
    editBtn.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg>';

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn btn-sm delete-btn";
    deleteBtn.dataset.action = "delete";
    deleteBtn.dataset.id = user.id;
    deleteBtn.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="m19 6-1 14H6L5 6"/><path d="M10 11v5M14 11v5"/></svg>';

    actionCell.append(editBtn, deleteBtn);
    row.append(nameCell, emailCell, statusCell, actionCell);
    tbody.appendChild(row);
  });
}

function deleteUser(id) {
  const index = users.findIndex(function (user) {
    return user.id === id;
  });
  if (index === -1) return;

  const confirmed = confirm(
    "Are you sure you want to delete " + users[index].name + "?",
  );
  if (!confirmed) return;

  users.splice(index, 1);
  renderTable();
}

function toggleUserStatus(id) {
  const user = users.find(function (item) {
    return item.id === id;
  });
  if (!user) return;

  user.status = user.status === "Active" ? "Inactive" : "Active";
  renderTable();
}

function openEditModal(id) {
  const user = users.find(function (u) {
    return u.id === id;
  });
  if (!user) return;

  const editModal = getEl("editModal");
  if (editModal.parentElement !== document.body) {
    document.body.appendChild(editModal);
  }

  getEl("editUserId").value = user.id;
  getEl("editName").value = user.name;
  getEl("editEmail").value = user.email;
  getEl("editStatus").value = user.status;

  bootstrap.Modal.getOrCreateInstance(editModal).show();
}

function saveEdit() {
  const form = getEl("editForm");
  if (!form.reportValidity()) return;

  const id = Number(getEl("editUserId").value);
  const user = users.find(function (u) {
    return u.id === id;
  });
  if (!user) return;

  user.name = getEl("editName").value.trim();
  user.email = getEl("editEmail").value.trim();
  user.status = getEl("editStatus").value;

  bootstrap.Modal.getOrCreateInstance(getEl("editModal")).hide();
  renderTable();
}

document.addEventListener("input", function (event) {
  if (event.target.id === "searchUser") {
    renderTable();
  }
});

document.addEventListener("click", function (event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const id = Number(button.dataset.id);
  if (button.dataset.action === "edit") openEditModal(id);
  if (button.dataset.action === "delete") deleteUser(id);
  if (button.dataset.action === "status") toggleUserStatus(id);
});


document.addEventListener("submit", function (event) {
  if (event.target.id === "editForm") {
    event.preventDefault();
    saveEdit();
  }
});
document.getElementById("resetEditForm").addEventListener("click", function () {
    getEl("editName").value = "";
    getEl("editEmail").value = "";
    getEl("editStatus").selectedIndex = -1;
});

renderTable();