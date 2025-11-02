document.addEventListener("DOMContentLoaded", () => {
  const content = document.querySelector(".cart-content");
  const totalItems = document.getElementById("total-items");
  const totalPrice = document.getElementById("total-price");
  const selectedList = document.getElementById("selected-items-list");
  const checkoutBtn = document.querySelector(".checkout-btn");

  // ===== MODAL =====
  const modal = document.getElementById("checkout-modal");
  const modalItems = document.getElementById("modal-items");
  const modalTotal = document.getElementById("modal-total");
  const cancelBtn = document.getElementById("cancel-checkout");
  const confirmBtn = document.getElementById("confirm-checkout");

  // 🔹 Event delegation untuk update & hapus
  content.addEventListener("submit", function (e) {
    e.preventDefault();
    const form = e.target;
    const isUpdate = form.classList.contains("form-update");
    const isRemove = form.classList.contains("form-remove");
    if (!isUpdate && !isRemove) return;

    const xhr = new XMLHttpRequest();
    xhr.open("POST", form.action, true);
    xhr.setRequestHeader("X-Requested-With", "XMLHttpRequest");

    const formData = new FormData(form);
    xhr.onload = function () {
      if (xhr.status === 200) {
        const res = JSON.parse(xhr.responseText);
        if (!res.success) return alert(res.message);

        if (isUpdate) {
          const row = form.closest(".cart-item");
          const price = parseInt(row.dataset.price);
          const qtyInput = form.querySelector("input[name='quantity']");
          const qty = parseInt(qtyInput.value);
          row.querySelector(".qty").textContent = qty;
          row.querySelector("strong").textContent =
            "Rp " + (price * qty).toLocaleString("id-ID");
        }

        if (isRemove) form.closest(".cart-item").remove();

        updateSummary();
      }
    };
    xhr.send(formData);
  });

  // 🔹 Checkbox toko -> ceklis semua produk di toko tsb
  document.querySelectorAll(".store-checkbox").forEach((storeCb) => {
    storeCb.addEventListener("change", () => {
      const storeSection = storeCb.closest(".store-section");
      storeSection.querySelectorAll(".item-checkbox").forEach((cb) => {
        cb.checked = storeCb.checked;
      });
      updateSummary();
    });
  });

  // 🔹 Checkbox produk individual
  document.querySelectorAll(".item-checkbox").forEach((cb) => {
    cb.addEventListener("change", updateSummary);
  });

  // 🔹 Hitung ulang total belanja
  function updateSummary() {
    const checkedItems = document.querySelectorAll(".item-checkbox:checked");
    let total = 0;
    let listHTML = "";

    checkedItems.forEach((cb) => {
      const row = cb.closest(".cart-item");
      const name = row.querySelector("h3").textContent;
      const price = parseInt(row.dataset.price);
      const qty = parseInt(row.querySelector(".qty").textContent);
      total += price * qty;
      listHTML += `<li>${name} (x${qty}) - Rp ${(price * qty).toLocaleString("id-ID")}</li>`;
    });

    selectedList.innerHTML = listHTML || "<li>Tidak ada item dipilih.</li>";
    totalItems.textContent = checkedItems.length;
    totalPrice.textContent = total.toLocaleString("id-ID");
    checkoutBtn.disabled = checkedItems.length === 0;
  }

  // ===== TOMBOL CHECKOUT =====
  checkoutBtn.addEventListener("click", () => {
    const checkedItems = document.querySelectorAll(".item-checkbox:checked");
    if (checkedItems.length === 0) {
      alert("Pilih minimal satu produk sebelum checkout.");
      return;
    }

    // Isi data ke modal
    let total = 0;
    let listHTML = "";
    checkedItems.forEach((cb) => {
      const row = cb.closest(".cart-item");
      const name = row.querySelector("h3").textContent;
      const qty = row.querySelector(".qty").textContent;
      const price = parseInt(row.dataset.price);
      total += price * qty;
      listHTML += `<li>${name} (x${qty})</li>`;
    });

    modalItems.innerHTML = listHTML;
    modalTotal.textContent = total.toLocaleString("id-ID");
    modal.classList.remove("hidden");
  });

  // ===== EVENT MODAL =====
  cancelBtn.addEventListener("click", () => {
    modal.classList.add("hidden");
  });

  confirmBtn.addEventListener("click", () => {
    const checkedItems = document.querySelectorAll(".item-checkbox:checked");
    const selectedIds = Array.from(checkedItems)
      .map((cb) => cb.closest(".cart-item").dataset.itemId)
      .join(",");

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/checkout/check_balance", true);
    xhr.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
    xhr.setRequestHeader("X-Requested-With", "XMLHttpRequest");

    xhr.onload = function () {
      if (xhr.status === 200) {
        const res = JSON.parse(xhr.responseText);
        modal.classList.add("hidden");

        if (!res.success) {
          alert(res.message);
          return;
        }

        if (res.enough_balance) {
          window.location.href = `/checkout?items=${selectedIds}`;
        } else {
          alert(
            `Saldo Anda tidak cukup.\nSaldo: Rp ${res.balance.toLocaleString(
              "id-ID"
            )}\nTotal: Rp ${res.total.toLocaleString("id-ID")}`
          );
        }
      } else {
        alert("Terjadi kesalahan koneksi ke server.");
      }
    };

    xhr.send("selected_ids=" + encodeURIComponent(selectedIds));
  });

  // 🔹 Inisialisasi awal
  updateSummary();
});
