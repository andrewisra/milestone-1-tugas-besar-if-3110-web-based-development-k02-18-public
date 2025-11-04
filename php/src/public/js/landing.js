document.addEventListener("DOMContentLoaded", () => {
  const filterForm = document.querySelector(".filter-bar");
  const perPageForm = document.querySelector(".per-page-form");
  const categorySelect = document.querySelector("select[name='category']");
  const sortSelect = document.querySelector("select[name='sort']");
  const perPageSelect = document.querySelector("#perPage");
  const minPriceInput = document.querySelector("input[name='min_price']");
  const maxPriceInput = document.querySelector("input[name='max_price']");

  // === Fungsi untuk menampilkan loading ===
  function showLoading() {
    document.body.classList.add("loading");
  }

  // === Auto-submit behavior ===
  if (categorySelect) {
    categorySelect.addEventListener("change", () => {
      showLoading();
      filterForm?.submit();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener("change", () => {
      showLoading();
      filterForm?.submit();
    });
  }

  if (perPageSelect) {
    perPageSelect.addEventListener("change", () => {
      showLoading();
      perPageForm?.submit();
    });
  }

  if (minPriceInput && maxPriceInput && filterForm) {
    filterForm.addEventListener("submit", (e) => {
      const minVal = parseInt(minPriceInput.value || "0", 10);
      const maxVal = parseInt(maxPriceInput.value || "0", 10);
      if (minVal && maxVal && minVal > maxVal) {
        e.preventDefault();
        alert("Harga minimum tidak boleh lebih besar dari harga maksimum.");
      } else {
        showLoading();
      }
    });
  }

  // === Loading saat klik pagination ===
  document.querySelectorAll(".pagination a").forEach((link) => {
    link.addEventListener("click", () => {
      showLoading();
    });
  });

  // Optional: tambahkan loading juga saat form search disubmit
  const searchForm = document.querySelector(".landing-search");
  if (searchForm) {
    searchForm.addEventListener("submit", () => {
      showLoading();
    });
  }
});
