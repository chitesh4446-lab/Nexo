// Demo Admin Credentials
const ADMIN_EMAIL = "admin@gmail.com";
const ADMIN_PASS = "admin123";

// Demo Users
let users = JSON.parse(localStorage.getItem("users")) || [
  {
    email: "user1@gmail.com",
    password: hashPassword("user123"),
    blocked: false,
    history: ["192.168.1.1 - 25 Feb 2026"]
  },
  {
    email: "user2@gmail.com",
    password: hashPassword("test456"),
    blocked: false,
    history: ["192.168.1.2 - 24 Feb 2026"]
  }
];

function hashPassword(pass) {
  return btoa(pass + "_hashed_demo");
}

function adminLogin() {
  const email = document.getElementById("adminEmail").value;
  const pass = document.getElementById("adminPass").value;

  if (email === ADMIN_EMAIL && pass === ADMIN_PASS) {
    document.getElementById("loginPage").classList.add("hidden");
    document.getElementById("adminPanel").classList.remove("hidden");
    renderUsers();
  } else {
    alert("Wrong Admin Credentials");
  }
}

function renderUsers() {
  const table = document.getElementById("userTable");
  table.innerHTML = "";
  document.getElementById("totalUsers").innerText = users.length;

  users.forEach((user, index) => {
    table.innerHTML += `
      <tr>
        <td>${user.email}</td>
        <td>${user.password}</td>
        <td>${user.blocked ? "Blocked" : "Active"}</td>
        <td>
          <button onclick="toggleBlock(${index})">
            ${user.blocked ? "Unblock" : "Block"}
          </button>
          <button onclick="forceLogout(${index})">Force Logout</button>
        </td>
        <td>
          <button onclick="showHistory(${index})">View</button>
        </td>
      </tr>
    `;
  });

  localStorage.setItem("users", JSON.stringify(users));
}

function toggleBlock(index) {
  users[index].blocked = !users[index].blocked;
  renderUsers();
}

function forceLogout(index) {
  alert(users[index].email + " has been force logged out.");
}

function showHistory(index) {
  document.getElementById("historyContent").innerHTML =
    users[index].history.join("<br>");
  document.getElementById("historyModal").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("historyModal").classList.add("hidden");
}

function logout() {
  document.getElementById("adminPanel").classList.add("hidden");
  document.getElementById("loginPage").classList.remove("hidden");
}