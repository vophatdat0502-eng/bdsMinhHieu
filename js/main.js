document.addEventListener("DOMContentLoaded", () => {
    /* ================================ AUTH ================================ */
    const auth = {
        isLoggedIn: () => localStorage.getItem("authUser") !== null,
        login: (username) => {
            localStorage.setItem("authUser", username);
            alert("Đăng nhập thành công!");
            location.reload();
        },
        logout: () => {
            localStorage.removeItem("authUser");
            alert("Bạn đã đăng xuất!");
            location.reload();
        }
    };
    document.querySelector("#loginBtn")?.addEventListener("click", () => auth.login("admin"));
    document.querySelector("#logoutBtn")?.addEventListener("click", auth.logout);

    /* ================================ DATA ================================ */
    let properties = JSON.parse(localStorage.getItem("properties")) || [];

    /* ================================ RENDER ================================ */
function createCard(post) {
  return `
    <div class="bg-white rounded-xl shadow-md hover:shadow-xl transition overflow-hidden">
      <img src="${post.images?.[0] || 'https://placehold.co/400x250'}" 
           alt="${post.title || 'Không có tiêu đề'}" 
           loading="lazy" class="w-full h-44 object-cover">
      <div class="p-4">
        <!-- Tiêu đề -->
        <h3 class="font-semibold text-lg text-gray-800 mb-2 line-clamp-1">
          ${post.title || "Không có tiêu đề"}
        </h3>

        <!-- Giá màu đỏ -->
        <p class="text-red-600 font-bold text-lg mb-2">
          ${post.price ? Number(post.price).toLocaleString("vi-VN") + " VNĐ" : "Liên hệ"}
        </p>

        <!-- Địa chỉ -->
        <p class="text-gray-600 text-sm mb-1">📍 ${post.location || post.address || "Chưa cập nhật"}</p>

        <!-- Loại -->
        <p class="text-gray-600 text-sm mb-1">🏠 Loại: ${post.type || "Không rõ"}</p>

        <!-- Diện tích -->
        <p class="text-gray-600 text-sm mb-3">📐 Diện tích: ${post.area ? post.area + " m²" : "Chưa rõ"}</p>

        <!-- Nút chi tiết màu tím -->
        <a href="property-detail.html?id=${post.id}" 
           class="inline-block bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition text-sm">
           Xem chi tiết
        </a>
      </div>
    </div>
  `;
}



    function renderList(container, list) {
        if (!container) return;
        container.innerHTML = list.length
          ? list.map(p => createCard(p)).join("")
          : `<p class="text-gray-500">Không tìm thấy kết quả</p>`;
    }

    /* ================================ FILTER ================================ */
    const searchInput = document.querySelector("#searchInput");
    const minPriceInput = document.querySelector("#minPrice");
    const maxPriceInput = document.querySelector("#maxPrice");
    const locationSelect = document.querySelector("#locationFilter");
    const sortSelect = document.querySelector("#sortFilter");
    const homeList = document.querySelector("#homeList");

    function filterProperties() {
        let filtered = [...properties];
        const keyword = searchInput?.value.toLowerCase() || "";
        if (keyword) filtered = filtered.filter(p => (p.title || "").toLowerCase().includes(keyword));

        const minPrice = parseInt(minPriceInput?.value) || 0;
        const maxPrice = parseInt(maxPriceInput?.value) || Infinity;
        filtered = filtered.filter(p => p.price >= minPrice && p.price <= maxPrice);

        const location = locationSelect?.value;
        if (location && location !== "all") {
            filtered = filtered.filter(p => (p.location || p.address) === location);
        }

        if (sortSelect?.value === "newest") {
            filtered.sort((a, b) => parseDate(b) - parseDate(a));
        }

        if (document.querySelector("#propertiesList")) {
            renderList(document.querySelector("#propertiesList"), filtered);
        }
        if (homeList) {
            renderList(homeList, filtered);
        }
    }

    [searchInput, minPriceInput, maxPriceInput, locationSelect, sortSelect].forEach(el => {
        el?.addEventListener("input", filterProperties);
        el?.addEventListener("change", filterProperties);
    });

    /* ================================ PARSE DATE ================================ */
    function parseDate(p) {
      if (p.createdAt) return new Date(p.createdAt);
      if (p.date) {
        const parts = p.date.split("/");
        if (parts.length === 3) {
          return new Date(parts[2], parts[1] - 1, parts[0]); // dd/mm/yyyy
        }
      }
      return new Date(0);
    }

    /* ================================ FEATURED + LATEST ================================ */
    const featuredList = document.getElementById("featuredList");
    const latestList = document.getElementById("latestList");

    if (featuredList) {
        const featuredPosts = properties.filter(p => p.featured || p.isFeatured);
        renderList(featuredList, featuredPosts);
    }
    if (latestList) {
        const latestPosts = [...properties]
          .sort((a, b) => parseDate(b) - parseDate(a))
          .slice(0, 6);
        renderList(latestList, latestPosts);
    }

    /* ================================ HOME INIT ================================ */
    if (homeList) {
        renderList(homeList, properties);
    }
});
function toggleMenu() {
  const menu = document.getElementById("mobileMenu");
  const overlay = document.getElementById("menuOverlay");
  const isOpen = !menu.classList.contains("translate-x-full");
  if (isOpen) {
    menu.classList.add("translate-x-full");
    overlay.classList.add("opacity-0");
    setTimeout(() => overlay.classList.add("hidden"), 300);
  } else {
    menu.classList.remove("translate-x-full");
    overlay.classList.remove("hidden");
    setTimeout(() => overlay.classList.remove("opacity-0"), 10);
  }
}
