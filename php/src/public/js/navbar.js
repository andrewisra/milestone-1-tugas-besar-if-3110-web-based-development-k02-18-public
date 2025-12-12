document.addEventListener("DOMContentLoaded", () => {
  const balanceBtn = document.getElementById("balance-btn");
  const modal = document.getElementById("topup-modal");
  const cancelBtn = document.getElementById("cancel-topup");
  const form = document.getElementById("topup-form");

  // Notification badge logic
  const notifBadge = document.getElementById("notif-badge");
  
  async function fetchUnreadCount() {
    try {
      const res = await fetch("/api/notifications/unread-count", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        const count = data.unread_count || 0;
        if (notifBadge) {
          if (count > 0) {
            notifBadge.textContent = count > 99 ? "99+" : count;
            notifBadge.classList.remove("hidden");
          } else {
            notifBadge.classList.add("hidden");
          }
        }
      }
    } catch (err) {
      console.error("Failed to fetch notification count:", err);
    }
  }

  // Fetch unread count on load and every 30 seconds
  if (notifBadge) {
    fetchUnreadCount();
    setInterval(fetchUnreadCount, 30000);
  }

  if (!balanceBtn) return;

  balanceBtn.addEventListener("click", (e) => {
    e.preventDefault();
    modal.classList.remove("hidden");
  });

  cancelBtn.addEventListener("click", () => {
    modal.classList.add("hidden");
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const amount = parseInt(document.getElementById("topup-amount").value);

    if (amount < 1000) {
      showToast("Minimal top up Rp 1.000", true);
      return;
    }

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/balance/topup", true);
    xhr.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
    xhr.setRequestHeader("X-Requested-With", "XMLHttpRequest");

    xhr.onload = function () {
      if (xhr.status === 200) {
        const res = JSON.parse(xhr.responseText);
        showToast(res.message, !res.success);

        if (res.success) {
          modal.classList.add("hidden");
          setTimeout(() => window.location.reload(), 1500);
        }
      } else {
        showToast("Terjadi kesalahan koneksi ke server.", true);
      }
    };

    xhr.send("amount=" + encodeURIComponent(amount));
  });

  function showToast(message, isError = false) {
    const toast = document.createElement("div");
    toast.className = "toast " + (isError ? "error" : "success");
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }
});
