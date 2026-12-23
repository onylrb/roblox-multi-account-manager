const STORAGE_KEY = "roblox_accounts_v1";

let accounts = JSON.parse(
  localStorage.getItem(STORAGE_KEY) || "[]"
);

function save() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(accounts)
  );
}

function formatTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;

  return [h, m, s]
    .map(x => String(x).padStart(2, "0"))
    .join(":");
}

function getDuration(account) {
  let seconds = account.elapsed || 0;

  if (account.startedAt) {
    seconds += Math.floor(
      (Date.now() - account.startedAt) / 1000
    );
  }

  return seconds;
}

function render() {
  const list = document.getElementById("accounts");
  const search = document
    .getElementById("search")
    .value.toLowerCase();

  list.innerHTML = "";

  const running = accounts.filter(
    a => a.startedAt !== null
  ).length;

  document.getElementById("total").textContent =
    accounts.length;

  document.getElementById("running").textContent =
    running;

  document.getElementById("stopped").textContent =
    accounts.length - running;

  accounts.forEach(account => {
    if (!account.username.toLowerCase().includes(search)) {
      return;
    }

    const card = document.createElement("div");
    card.className = "account";

    const name = document.createElement("h3");
    name.textContent = account.username;

    const status = document.createElement("p");
    status.className = "status";

    status.textContent = account.startedAt
      ? "SESSION ACTIVE"
      : "SESSION STOPPED";

    if (account.startedAt) {
      status.classList.add("running");
    }

    const timer = document.createElement("p");
    timer.textContent =
      "Duration: " + formatTime(getDuration(account));

    const start = document.createElement("button");
    start.className = "start";
    start.textContent = "START";

    start.disabled = account.startedAt !== null;

    start.onclick = () => {
      account.startedAt = Date.now();
      save();
      render();
    };

    const stop = document.createElement("button");
    stop.className = "stop";
    stop.textContent = "STOP";

    stop.disabled = account.startedAt === null;

    stop.onclick = () => {
      account.elapsed = getDuration(account);
      account.startedAt = null;
      save();
      render();
    };

    const reset = document.createElement("button");
    reset.className = "reset";
    reset.textContent = "RESET";

    reset.onclick = () => {
      account.elapsed = 0;
      account.startedAt = null;
      save();
      render();
    };

    const remove = document.createElement("button");
    remove.className = "delete";
    remove.textContent = "DELETE";

    remove.onclick = () => {
      if (confirm("Hapus " + account.username + "?")) {
        accounts = accounts.filter(
          a => a.id !== account.id
        );
        save();
        render();
      }
    };

    card.append(
      name, status, timer,
      start, stop, reset, remove
    );

    list.appendChild(card);
  });
}

document.getElementById("addBtn").onclick = () => {
  const input = document.getElementById("username");
  const username = input.value.trim();

  if (!username) {
    alert("Masukkan username!");
    return;
  }

  if (accounts.some(
    a => a.username.toLowerCase() === username.toLowerCase()
  )) {
    alert("Username sudah terdaftar!");
    return;
  }

  accounts.push({
    id: crypto.randomUUID(),
    username: username,
    elapsed: 0,
    startedAt: null
  });

  save();
  input.value = "";
  render();
};

document.getElementById("search").oninput = render;

setInterval(render, 1000);

render();