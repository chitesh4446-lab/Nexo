// ================= FIREBASE CONFIG =================
const firebaseConfig = {
  apiKey: "AIzaSyAUXCd5T1cfsSfZguvAWwl8rKRk_UANzL4",
  authDomain: "nexo-13c19.firebaseapp.com",
  projectId: "nexo-13c19",
  storageBucket: "nexo-13c19.appspot.com",
  messagingSenderId: "762690868870",
  appId: "1:762690868870:web:0c36ae7193bf92ccc82307"
};

firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const db = firebase.firestore();


// ================= PAGE LOAD =================
document.addEventListener("DOMContentLoaded", function () {

  const loginBtn = document.getElementById("loginBtn");
  const loginModal = document.getElementById("loginModal");
  const dropdown = document.getElementById("userDropdown");

  // LOGIN BUTTON
  loginBtn.addEventListener("click", function () {
    if (auth.currentUser) {
      dropdown.style.display =
        dropdown.style.display === "block" ? "none" : "block";
    } else {
      loginModal.style.display = "flex";
    }
  });

  // GOOGLE LOGIN
  window.googleLogin = function () {
    const provider = new firebase.auth.GoogleAuthProvider();
    auth.signInWithPopup(provider)
      .then(() => loginModal.style.display = "none")
      .catch(error => alert(error.message));
  };

  // YAHOO LOGIN
  window.yahooLogin = function () {
    const provider = new firebase.auth.OAuthProvider("yahoo.com");
    auth.signInWithPopup(provider)
      .then(() => loginModal.style.display = "none")
      .catch(error => alert(error.message));
  };

  window.closeModal = function () {
    loginModal.style.display = "none";
  };

  // AUTH STATE
  auth.onAuthStateChanged(function (user) {

    if (user) {

      db.collection("users").doc(user.uid).set({
        name: user.displayName || "No Name",
        email: user.email,
        uid: user.uid,
        lastLogin: firebase.firestore.FieldValue.serverTimestamp()
      }, { merge: true });

      const name = user.displayName || user.email;
      const firstLetter = name.charAt(0).toUpperCase();

      loginBtn.innerHTML = firstLetter;
      loginBtn.style.cssText =
        "width:40px;height:40px;border-radius:50%;background:#111;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:bold;";

      dropdown.innerHTML = `
        <a href="#">Profile</a>
        <a href="#">Wishlist</a>
        <a href="#">Download History</a>
        <a href="#">Upgrade to Premium</a>
        <a href="#" id="logoutBtn">Logout</a>
      `;

      document.getElementById("logoutBtn").onclick = function (e) {
        e.preventDefault();
        auth.signOut().then(() => location.reload());
      };

    } else {
      loginBtn.innerHTML = "Login";
      loginBtn.removeAttribute("style");
      dropdown.style.display = "none";
    }

  });

  loadFolders();
});


// ================= LOAD FOLDERS =================
function loadFolders() {

  const container = document.getElementById("folderContainer");
  container.innerHTML = "";

  db.collection("Folders")
    .get()
    .then(snapshot => {

      let folders = [];

      snapshot.forEach(doc => {
        folders.push({ id: doc.id, ...doc.data() });
      });

      renderFolders(folders);

      // 🔥 SHUFFLE POSITION EVERY 5 SECONDS
      setInterval(() => {
        folders.sort(() => Math.random() - 0.5);
        renderFolders(folders);
      }, 5000);

    });
}


// ================= RENDER FOLDERS =================
function renderFolders(folders) {

  const container = document.getElementById("folderContainer");
  container.innerHTML = "";

  folders.forEach(folder => {

    const card = document.createElement("div");
    card.className = "folder-card";

    const img = document.createElement("img");
    img.className = "folder-thumb";
    img.src = folder.Thumbnails[0];

    const name = document.createElement("p");
    name.textContent = folder.name;

    card.appendChild(img);
    card.appendChild(name);

    // THUMBNAIL ROTATION
    let index = 0;
    setInterval(() => {

      index = (index + 1) % folder.Thumbnails.length;

      img.style.opacity = "0";

      setTimeout(() => {
        img.src = folder.Thumbnails[index];
        img.style.opacity = "1";
      }, 400);

    }, 3000);

    card.onclick = function () {
      openFolder(folder.id, folder.name);
    };

    container.appendChild(card);
  });
}


// ================= OPEN FOLDER =================
function openFolder(folderId, folderName) {

  const container = document.getElementById("photoContainer");
  container.innerHTML = "<h2 style='margin:20px'>Loading...</h2>";

  db.collection("Photos")
    .where("category", "==", folderId)
    .orderBy("createdAt", "desc")
    .limit(50)
    .get()
    .then(snapshot => {

      container.innerHTML = `<h2 style="margin:20px">${folderName}</h2>`;

      snapshot.forEach(doc => {

        const data = doc.data();

        container.innerHTML += `
          <div class="image-card">
            <img src="${data.imageUrl}">
            <p>${data.title}</p>
          </div>
        `;
      });

    });
}
function loadFolders() {

  const container = document.querySelector(".folder-grid");

  container.innerHTML = "Loading...";

  db.collection("Folder").get()
    .then((snapshot) => {

      console.log("Docs found:", snapshot.size);

      if (snapshot.empty) {
        container.innerHTML = "<p>No folders found</p>";
        return;
      }

      container.innerHTML = "";

      snapshot.forEach((doc) => {

        const data = doc.data();

        const card = document.createElement("div");
        card.className = "folder-card";

        const img = document.createElement("img");
        img.src = data.Thumbnails[0];   // T capital hai — sahi hai

        const name = document.createElement("p");
        name.textContent = data.name;

        card.appendChild(img);
        card.appendChild(name);
        container.appendChild(card);

      });

    })
    .catch((error) => {
      console.log("Firestore error:", error);
    });
}

loadFolders();
db.collection("Folder").get().then(snapshot => {
  console.log("Checking Folder collection");
  console.log("Docs:", snapshot.size);
});

db.collection("Folders").get().then(snapshot => {
  console.log("Checking Folders collection");
  console.log("Docs:", snapshot.size);
});