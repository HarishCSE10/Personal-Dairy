// --- restrict future dates ---
var memorydateinput = document.getElementById("memory-date-input");
var today = new Date();
var dd = String(today.getDate()).padStart(2, "0");
var mm = String(today.getMonth() + 1).padStart(2, "0"); // Months are 0-based
var yyyy = today.getFullYear();

var formattedToday = yyyy + "-" + mm + "-" + dd;
memorydateinput.setAttribute("max", formattedToday);



// --- select other inputs ---
var popupoverlay = document.querySelector(".popup-overlay");
var popupcard = document.querySelector(".popup-card");
var addpopupbutton = document.getElementById("add-popup-button");
var cancelpopup = document.getElementById("cancel-popup");

var container = document.querySelector(".container");
var addmemory = document.getElementById("add-memory");

var memorytitleinput = document.getElementById("memory-title-input");
var memorytimeinput = document.getElementById("memory-time-input");
var memorydateinput = document.getElementById("memory-date-input");
var memorydetailinput = document.getElementById("memory-detail-input");
var memoryemojiinput = document.getElementById("memory-emoji-input");
var memoryimageinput = document.getElementById("memory-image-input");

let editingCard = null; // current card being edited
let formattedDate = "";
let formattedTime = "";

// ---------------- Popup ----------------
addpopupbutton.addEventListener("click", function () {
  popupoverlay.style.display = "block";
  popupcard.style.display = "block";
  clearForm();
});

cancelpopup.addEventListener("click", function (event) {
  event.preventDefault();
  popupoverlay.style.display = "none";
  popupcard.style.display = "none";
  editingCard = null;
});

// ---------------- Add or Save Memory ----------------
addmemory.addEventListener("click", function (event) {
  event.preventDefault();

  if (
    !memorytitleinput.value.trim() ||
    !memorydateinput.value ||
    !memorytimeinput.value.trim() ||
    !memorydetailinput.value.trim()
  ) {
    alert("Please fill title, date, time and detail.");
    return;
  }

  // 🚨 Check for at least 50 words
  const wordCount = memorydetailinput.value.trim().split(/\s+/).length;
  if (wordCount < 50) {
    alert("⚠️ Please write at least 50 words for your memory.");
    return;
  }

  // format date -> dd/mm/yyyy
  let d = new Date(memorydateinput.value);
  let day = d.getDate().toString().padStart(2, "0");
  let month = (d.getMonth() + 1).toString().padStart(2, "0");
  let year = d.getFullYear();
  formattedDate = `${day}/${month}/${year}`;

  // format time -> IST
  let [hours, minutes] = memorytimeinput.value.split(":");
  let timeObj = new Date();
  timeObj.setHours(hours, minutes);
  formattedTime = new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  }).format(timeObj);

  // Handle image
  if (memoryimageinput.files && memoryimageinput.files[0]) {
    getBase64(memoryimageinput.files[0], function (base64Img) {
      saveCard(base64Img);
    });
  } else {
    const currentImg =
      editingCard?.querySelector("img")?.getAttribute("src") || "";
    saveCard(currentImg);
  }
});

function saveCard(imgSrc) {
  const imageHTML = imgSrc
    ? `<img src="${imgSrc}" alt="Memory Image" class="memory-img">`
    : `<img src="images/welcome.jpg" alt="Default Memory" class="memory-img">`; // fallback

  if (editingCard) {
    editingCard.innerHTML = `
      ${imageHTML}
      <h3>${escapeHtml(memorytitleinput.value)}</h3>
      <h4>${formattedDate} | ${formattedTime}</h4>
      <p class="memory-text">${escapeHtml(memorydetailinput.value)}</p>
      <p>${escapeHtml(memoryemojiinput.value)}</p>
      <button>Delete</button>
      <button>Edit</button>
    `;
    editingCard = null;
  } else {
    let div = document.createElement("div");
    div.setAttribute("class", "diary-container");
    div.innerHTML = `
      ${imageHTML}
      <h3>${escapeHtml(memorytitleinput.value)}</h3>
      <h4>${formattedDate} | ${formattedTime}</h4>
      <p class="memory-text">${escapeHtml(memorydetailinput.value)}</p>
      <p>${escapeHtml(memoryemojiinput.value)}</p>
      <p class="start-note">✨Start writing your diary and edit this card when you begin your journey✨.</p>
      <button>Delete</button>
      <button>Edit</button>
    `;
    container.append(div);
  }

  saveToLocal();
  popupoverlay.style.display = "none";
  popupcard.style.display = "none";
  clearForm();
}

// ---------------- Event Delegation for Delete & Edit ----------------
container.addEventListener("click", function (e) {
  if (e.target.tagName === "BUTTON") {
    const card = e.target.parentElement;

    if (e.target.innerText === "Delete") {
      if (editingCard === card) editingCard = null;
      card.remove();
      saveToLocal();
    } else if (e.target.innerText === "Edit") {
      editingCard = card;
      const title = card.querySelector("h3")?.innerText || "";
      const h4 = card.querySelector("h4")?.innerText || "";
      let [date, time] = h4.split("|").map((s) => s.trim());

      const [day, month, year] = date.split("/");
      let isoDate = `${year}-${month}-${day}`;

      // convert time back to 24h
      let isoTime = "";
      if (time) {
        const [t, ampm] = time.split(" ");
        let [hh, mm] = t.split(":").map(Number);
        if (ampm === "PM" && hh !== 12) hh += 12;
        if (ampm === "AM" && hh === 12) hh = 0;
        isoTime = `${String(hh).padStart(2, "0")}:${String(mm).padStart(
          2,
          "0"
        )}`;
      }

      const detail = card.querySelectorAll("p")[0]?.innerText || "";
      const emoji = card.querySelectorAll("p")[1]?.innerText || "";

      memorytitleinput.value = title;
      memorydateinput.value = isoDate;
      memorytimeinput.value = isoTime;
      memorydetailinput.value = detail;
      memoryemojiinput.value = emoji;
      memoryimageinput.value = "";

      popupoverlay.style.display = "block";
      popupcard.style.display = "block";
    }
  }
});

// ---------------- Helpers ----------------
function clearForm() {
  memorytitleinput.value = "";
  memorydateinput.value = "";
  memorytimeinput.value = "";
  memorydetailinput.value = "";
  memoryemojiinput.value = "";
  memoryimageinput.value = "";
}

function escapeHtml(text) {
  if (!text) return "";
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// convert image file → Base64
function getBase64(file, callback) {
  const reader = new FileReader();
  reader.onload = function (e) {
    callback(e.target.result);
  };
  reader.readAsDataURL(file);
}

// ---------------- LocalStorage ----------------
function saveToLocal() {
  localStorage.setItem("memories", container.innerHTML);
}

function loadFromLocal() {
  const data = localStorage.getItem("memories");
  if (data) {
    container.innerHTML = data;
  } else {
    // Default card for first visit
    container.innerHTML = `
      <div class="diary-container">
        <img src="images/default.jpg" alt="Memory Image" class="memory-img" />
        <h3>I Created My Diary On 12/09/2025</h3>
        <h4>at 3:10 AM</h4>
        <p class="memory-text">
          "Every heartbeat carries a story, every smile holds a memory, and
          every tear whispers a lesson. This diary is more than words on a page
          — it is your sanctuary of emotions, a timeless garden where your
          precious moments bloom."
        </p>
         <p class="start-note">
      ✨Start writing your diary and edit this card when you begin your journey✨.
        </p>
        <button>Delete</button>
        <button>Edit</button>
      </div>
    `;
    saveToLocal();
  }
}

window.onload = loadFromLocal;

function setDefaultImage(img) {
  img.onerror = () => {
    img.src = "images/default pic.jpg"; // make sure file exists
  };
}

// apply fallback when page loads
document.querySelectorAll(".memory-img").forEach(setDefaultImage);

// also apply fallback when new cards are added
const observer = new MutationObserver(() => {
  document.querySelectorAll(".memory-img").forEach(setDefaultImage);
});
observer.observe(container, { childList: true, subtree: true });
