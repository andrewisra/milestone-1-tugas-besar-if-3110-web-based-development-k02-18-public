document.addEventListener("DOMContentLoaded", function () {
  const grid = document.querySelector(".product-grid");
  const pagination = document.querySelector(".pagination");
  const perPageSelect = document.querySelector("#perPage");
  const searchInput = document.querySelector("input[name='search']");

  let currentPage = 1;
  let currentPerPage = parseInt(perPageSelect?.value || 10);

  // === Fungsi utama untuk load data produk ===
  function loadProducts(page = 1, perPage = currentPerPage) {
    grid.classList.add("loading");

    const search = searchInput ? searchInput.value.trim() : "";
    const url = `/?page=${page}&perPage=${perPage}&search=${encodeURIComponent(search)}`;

    const xhr = new XMLHttpRequest();
    xhr.open("GET", url, true);
    xhr.setRequestHeader("Accept", "application/json");

    xhr.onreadystatechange = function () {
      if (xhr.readyState === 4) {
        grid.classList.remove("loading");

        if (xhr.status === 200) {
          try {
            const data = JSON.parse(xhr.responseText);
            currentPage = data.page;
            currentPerPage = data.perPage;
            renderProducts(data.products);
            renderPagination(data.page, data.totalPages);
          } catch (err) {
            grid.innerHTML = `<p class="error">Gagal parsing data produk.</p>`;
          }
        } else {
          grid.innerHTML = `<p class="error">Gagal memuat produk (${xhr.status}).</p>`;
        }
      }
    };

    xhr.send();
  }

  // === Render produk ===
  function renderProducts(products) {
    if (!products.length) {
      grid.innerHTML = `<p class="no-product">Tidak ada produk ditemukan.</p>`;
      return;
    }

    grid.innerHTML = products
      .map(
        (p) => `
      <div class="product-card">
        <img src="${p.main_image_path}" alt="${p.product_name}" class="product-img">
        <div class="product-details">
          <h3 class="product-name">${p.product_name}</h3>
          <p class="product-price">Rp ${Number(p.price).toLocaleString("id-ID")}</p>
          <p class="product-store">Toko: ${p.store_name}</p>
          <a href="/product?id=${p.product_id}" class="btn-buy">Lihat Detail</a>
        </div>
      </div>
      `
      )
      .join("");
  }

  // === Render pagination dinamis ===
  function renderPagination(current, totalPages) {
    pagination.innerHTML = "";

    if (totalPages <= 1) return;

    if (current > 1)
      pagination.innerHTML += `<a href="#" class="page-btn" data-page="${current - 1}">Previous</a>`;

    for (let i = 1; i <= totalPages; i++) {
      pagination.innerHTML += `<a href="#" class="page-btn ${i === current ? "active" : ""}" data-page="${i}">${i}</a>`;
    }

    if (current < totalPages)
      pagination.innerHTML += `<a href="#" class="page-btn" data-page="${current + 1}">Next</a>`;

    // Delegasi event pagination
    pagination.querySelectorAll(".page-btn").forEach((btn) => {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        const newPage = parseInt(this.dataset.page, 10);
        if (!isNaN(newPage)) loadProducts(newPage, currentPerPage);
      });
    });
  }

  // === Event change untuk jumlah item per halaman ===
  if (perPageSelect) {
    perPageSelect.addEventListener("change", function () {
      currentPerPage = parseInt(perPageSelect.value, 10);
      loadProducts(1, currentPerPage);
    });
  }

  // === Load awal ===
  loadProducts();
});
