document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("propertiesGrid");
  const pagination = document.getElementById("pagination");
  const noResults = document.getElementById("noResultsMessage");

  if (!grid) return;

  // Lấy dữ liệu từ localStorage
  let posts = JSON.parse(localStorage.getItem("properties")) || [];

  // Hàm lọc dữ liệu
  function filterPosts() {
    const locationValue = document.getElementById("filterLocation")?.value.toLowerCase() || "";
    const typeValue = document.getElementById("filterType")?.value || "";
    const priceValue = document.getElementById("filterPrice")?.value || "";

    return posts.filter(post => {
      let ok = true;

      // Vị trí
      if (locationValue && !post.location.toLowerCase().includes(locationValue)) {
        ok = false;
      }

      // Loại hình
      if (typeValue && post.type !== typeValue) {
        ok = false;
      }

      // Giá
      const price = Number(post.price);
      if (priceValue === "1" && price >= 1000000000) ok = false;
      if (priceValue === "3" && (price < 1000000000 || price > 3000000000)) ok = false;
      if (priceValue === "5" && (price < 3000000000 || price > 5000000000)) ok = false;
      if (priceValue === "10" && (price < 5000000000 || price > 10000000000)) ok = false;
      if (priceValue === "11" && price <= 10000000000) ok = false;

      return ok;
    });
  }

// Render danh sách
function renderProperties(page = 1, perPage = 6) {
  const filtered = filterPosts();
  grid.innerHTML = "";
  const start = (page - 1) * perPage;
  const items = filtered.slice(start, start + perPage);

  if (items.length === 0) {
    noResults.classList.remove("hidden");
    pagination.innerHTML = "";
    return;
  } else {
    noResults.classList.add("hidden");
  }

items.forEach(post => {
  const card = document.createElement("div");
  card.className = "bg-white shadow rounded-lg overflow-hidden hover:shadow-lg transition";

  card.innerHTML = `
    <img src="${post.images?.[0] || 'https://placehold.co/400x250'}"
         alt="${post.title}" class="w-full h-48 object-cover">
    <div class="p-4">
      <h3 class="font-bold text-lg mb-2">${post.title}</h3>
      
      <!-- 🔴 Giá màu đỏ -->
      <p class="text-red-600 font-bold mb-2">
        ${Number(post.price).toLocaleString("vi-VN")} VNĐ
      </p>
      
      <p class="text-sm text-gray-600 mb-1">📍 ${post.address}</p>
      <p class="text-sm text-gray-600 mb-1">🏠 Loại: ${post.type}</p>
      <p class="text-sm text-gray-600 mb-1">📐 Diện tích: ${post.area || "Chưa cập nhật"} m²</p>
      
      <!-- 💜 Link chi tiết tím khi hover -->
      <a href="property-detail.html?id=${post.id}"
         class="inline-block bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 text-sm">
         Xem chi tiết
      </a>
    </div>
  `;
  grid.appendChild(card);
});


  renderPagination(filtered.length, page, perPage);
}


  // Render phân trang
  function renderPagination(totalItems, currentPage, perPage) {
    pagination.innerHTML = "";
    const totalPages = Math.ceil(totalItems / perPage);

    if (totalPages <= 1) return; // Không cần phân trang nếu chỉ có 1 trang

    for (let i = 1; i <= totalPages; i++) {
      const btn = document.createElement("button");
      btn.textContent = i;
      btn.className = `px-3 py-1 rounded ${i === currentPage ? "bg-blue-600 text-white" : "bg-gray-200"}`;
      btn.onclick = () => renderProperties(i, perPage);
      pagination.appendChild(btn);
    }
  }

  // Nút tìm kiếm
  document.getElementById("btnFilter")?.addEventListener("click", () => {
    renderPropertiesList();
  });

  // Enter để tìm
  document.getElementById("filterLocation")?.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      renderProperties();
    }
  });

  // Load ban đầu
  renderProperties();
});
// Hiển thị tin mới (lấy 3 tin cuối cùng)
function renderLatestPosts(containerId) {
  const grid = document.getElementById(containerId);
  if (!grid) return;

  let posts = JSON.parse(localStorage.getItem("properties")) || [];
  let latest = posts.slice(-3).reverse(); // lấy 3 tin mới nhất

  grid.innerHTML = "";
  latest.forEach(post => {
    grid.innerHTML += `
      <div class="bg-white shadow rounded-lg overflow-hidden">
        <img src="${post.images?.[0] || 'https://placehold.co/400x250'}"
             alt="${post.title}" class="w-full h-40 object-cover">
        <div class="p-4">
          <h3 class="font-bold text-lg">${post.title}</h3>
          <p class="text-red-600 font-semibold">${Number(post.price).toLocaleString("vi-VN")} VNĐ</p>
          <a href="property-detail.html?id=${post.id}" class="text-blue-600 text-sm hover:underline">Xem chi tiết</a>
        </div>
      </div>
    `;
  });
}

// Hiển thị tin nổi bật (ví dụ chọn theo giá cao nhất)
function renderFeaturedPosts(containerId) {
  const grid = document.getElementById(containerId);
  if (!grid) return;

  let posts = JSON.parse(localStorage.getItem("properties")) || [];
  let featured = posts.sort((a, b) => b.price - a.price).slice(0, 3); // lấy 3 tin giá cao nhất

  grid.innerHTML = "";
  featured.forEach(post => {
    grid.innerHTML += `
      <div class="bg-white shadow rounded-lg overflow-hidden">
        <img src="${post.images?.[0] || 'https://placehold.co/400x250'}"
             alt="${post.title}" class="w-full h-40 object-cover">
        <div class="p-4">
          <h3 class="font-bold text-lg">${post.title}</h3>
          <p class="text-red-600 font-semibold">${Number(post.price).toLocaleString("vi-VN")} VNĐ</p>
          <a href="property-detail.html?id=${post.id}" class="text-blue-600 text-sm hover:underline">Xem chi tiết</a>
        </div>
      </div>
    `;
  });
}
function renderPropertiesList(container, list) {
  container.innerHTML = "";

  list.forEach((prop) => {
    container.innerHTML += `
      <div class="bg-white rounded-lg shadow p-4">
        <img src="${prop.images && prop.images[0] ? prop.images[0] : 'images/no-image.png'}" 
             class="w-full h-48 object-cover rounded-lg mb-3" alt="${prop.title}">
        <h3 class="text-lg font-bold mb-2">${prop.title}</h3>
        <p class="text-sm text-gray-600 mb-1">🏠 Loại: ${prop.type}</p>
        <p class="text-sm text-gray-600 mb-1">📍 ${prop.address}</p>
        <p class="text-sm text-gray-600 mb-1">📐 Diện tích: ${prop.area} m²</p>
        <p class="text-blue-600 font-bold mb-2">${Number(prop.price).toLocaleString()} VNĐ</p>
        <a href="property-detail.html?id=${prop.id}" 
           class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 block text-center">Xem chi tiết</a>
      </div>
    `;
  });
}

