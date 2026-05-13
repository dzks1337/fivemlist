let serverID = "mlz6pv";

const priorityPlayers = ["cool down", "tinky winky"];

let joinTimes = JSON.parse(localStorage.getItem("joinTimes") || "{}");
let favoritePlayers = JSON.parse(localStorage.getItem("favoritePlayers") || "[]");
let cachedPlayers = JSON.parse(localStorage.getItem("cachedPlayers") || "[]");

function saveJoinTimes() {
  localStorage.setItem("joinTimes", JSON.stringify(joinTimes));
}

function saveFavorites() {
  localStorage.setItem("favoritePlayers", JSON.stringify(favoritePlayers));
}

function saveCache(players) {
  localStorage.setItem("cachedPlayers", JSON.stringify(players));
}

function formatTime(sec) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;

  return `${h}H ${m}M ${s}S`;
}

function getPingClass(ping) {
  if (ping < 60) return "ping-low";
  if (ping < 120) return "ping-mid";

  return "ping-high";
}

function isFavorite(name) {
  return favoritePlayers.includes(name.toLowerCase());
}

function toggleFavorite(name) {

  const lower = name.toLowerCase();

  if (favoritePlayers.includes(lower)) {
    favoritePlayers = favoritePlayers.filter(p => p !== lower);
  } else {
    favoritePlayers.push(lower);
  }

  saveFavorites();
  renderPlayers(cachedPlayers);
}

function sortPlayers(players) {

  return players.sort((a, b) => {

    const aPriority = priorityPlayers.includes(a.name.toLowerCase());
    const bPriority = priorityPlayers.includes(b.name.toLowerCase());

    if (aPriority && !bPriority) return -1;
    if (!aPriority && bPriority) return 1;

    const aFav = isFavorite(a.name);
    const bFav = isFavorite(b.name);

    if (aFav && !bFav) return -1;
    if (!aFav && bFav) return 1;

    return a.id - b.id;
  });
}

function renderPlayers(players) {

  const tbody = document.getElementById("players");

  tbody.innerHTML = "";

  const now = Math.floor(Date.now() / 1000);

  players = sortPlayers(players);

  players.forEach((p) => {

    if (!joinTimes[p.id]) {
      joinTimes[p.id] = now;
    }

    const onlineTime = now - joinTimes[p.id];

    const tr = document.createElement("tr");

    const isPriority = priorityPlayers.includes(p.name.toLowerCase());
    const fav = isFavorite(p.name);

    tr.innerHTML = `
      <td class="fav-btn" data-name="${p.name}">
        <i class="fa-solid fa-star ${fav ? 'fav-active' : 'fav-inactive'}"></i>
      </td>

      <td class="id">${p.id}</td>

      <td class="${isPriority ? 'priority' : ''}">
        ${isPriority ? '<i class="fa-solid fa-heart"></i> ' : ''}${p.name}
      </td>

      <td>
        <span class="ping ${getPingClass(p.ping)}">
          ${p.ping}
        </span>
      </td>

      <td>${formatTime(onlineTime)}</td>
    `;

    tbody.appendChild(tr);
  });

  document.querySelectorAll(".fav-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      toggleFavorite(btn.dataset.name);
    });
  });

  saveJoinTimes();
}

async function fetchPlayers() {

  try {

    const res = await fetch(
      `https://corsproxy.io/?https://servers-frontend.fivem.net/api/servers/single/${serverID}`
    );

    if (!res.ok) {
      throw new Error("Nie znaleziono serwera");
    }

    const data = await res.json();

    if (!data.Data) {
      throw new Error("Błędne ID serwera");
    }

    let players = data.Data.players || [];

    cachedPlayers = players;

    saveCache(players);

    const playersCount = data.Data.clients || 0;
    const maxPlayers = data.Data.sv_maxclients || 0;
    const hostname = data.Data.hostname || "Unknown";

    document.getElementById("main").innerHTML =
      `<span class="colored-text">${hostname}</span>}`;

    document.getElementById("playerslimit").innerHTML =`Active Players | ${playersCount}/${maxPlayers}`;

    renderPlayers(players);

    Object.keys(joinTimes).forEach(id => {

      if (!players.find(p => p.id == id)) {
        delete joinTimes[id];
      }

    });

    saveJoinTimes();

  } catch (e) {

    console.error("Błąd API:", e);

    document.getElementById("main").innerHTML =
      `<span style="color:red;">Nie znaleziono serwera</span>`;

    renderPlayers([]);
  }
}

fetchPlayers();

setInterval(() => {
  fetchPlayers();
}, 5000);

const searchInput = document.getElementById("searchInput");

searchInput.addEventListener("input", function () {

  const value = this.value.toLowerCase().trim();

  const rows = document.querySelectorAll("#players tr");

  rows.forEach((row) => {

    const playerId = row.children[1].innerText.toLowerCase();
    const playerName = row.children[2].innerText.toLowerCase();

    const matchId = playerId.includes(value);
    const matchName = playerName.includes(value);

    row.style.display = (matchId || matchName)
      ? ""
      : "none";
  });
});

const miamiBtn = document.getElementById("miamirp");
const peakBtn = document.getElementById("peakrp");
const searchID = document.getElementById("searchID");

miamiBtn.addEventListener("click", () => {

  serverID = "mlz6pv";

  fetchPlayers();
});

peakBtn.addEventListener("click", () => {

  serverID = "vz5vzr";

  fetchPlayers();
});

searchID.addEventListener("keydown", (e) => {

  if (e.key === "Enter") {

    e.preventDefault();

    const value = searchID.value.trim().toLowerCase();

    if (value.length >= 4) {

      serverID = value;

      document.getElementById("main").innerHTML =
        `<span class="colored-text">Ładowanie serwera...</span>`;

      fetchPlayers();
    }
  }
});