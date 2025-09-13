document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  const postId = params.get("id");

  const properties = JSON.parse(localStorage.getItem("properties")) || [];
  const property = properties.find(p => p.id == postId);

  const detailDiv = document.getElementById("detail");
  const adminPostsDiv = document.getElementById("adminPosts");
  const loading = document.getElementById("loading");

  if (!property) {
    loading.innerHTML = "❌ Tin không tồn tại hoặc đã bị xóa!";
    return;
  }

  // Nếu có nhiều ảnh thì dùng carousel
  const images = property.images && property.images.length > 0 
    ? property.images 
    : [property.image || "https://placehold.co/800x500"];
  let currentIndex = 0;

  function renderImage() {
    document.getElementById("carousel").innerHTML = `
      <div class="relative">
        <img src="${images[currentIndex]}" class="w-full max-h-[400px] object-cover rounded shadow">
        <span class="absolute bottom-2 right-2 bg-black bg-opacity-60 text-white px-3 py-1 rounded text-sm">
          ${currentIndex + 1} / ${images.length}
        </span>
        ${images.length > 1 ? `
          <button id="prevBtn" class="absolute left-2 top-1/2 -translate-y-1/2 bg-gray-700 text-white px-2 py-1 rounded">❮</button>
          <button id="nextBtn" class="absolute right-2 top-1/2 -translate-y-1/2 bg-gray-700 text-white px-2 py-1 rounded">❯</button>
        ` : ""}
      </div>
    `;

    if (images.length > 1) {
      document.getElementById("prevBtn").onclick = () => {
        currentIndex = (currentIndex - 1 + images.length) % images.length;
        renderImage();
      };
      document.getElementById("nextBtn").onclick = () => {
        currentIndex = (currentIndex + 1) % images.length;
        renderImage();
      };
    }
  }

  // Hiển thị chi tiết tin
  detailDiv.innerHTML = `
    <h2 class="text-2xl md:text-3xl font-bold mb-4">${property.title}</h2>
    <div id="carousel" class="mb-6"></div>

    <div class="grid md:grid-cols-2 gap-4 mb-6">
      <p><strong>📍 Địa chỉ:</strong> ${property.address || property.location || "Chưa có"}</p>
      <p class="text-2xl font-bold text-red-600">
  💰 ${Number(property.price).toLocaleString()} VNĐ
</p>

      <p><strong>📐 Diện tích:</strong> ${property.area || "Chưa có"}</p>
      <p><strong>🛏️ Số phòng:</strong> ${property.rooms || "Chưa có"}</p>
      <p><strong>📅 Ngày đăng:</strong> ${property.createdAt ? new Date(property.createdAt).toLocaleDateString("vi-VN") : "Chưa rõ"}</p>
    </div>

    <div class="mt-6">
      <h3 class="text-xl font-semibold mb-2">📖 Mô tả chi tiết</h3>
      <p class="text-gray-700 leading-relaxed">${property.description}</p>
    </div>

    <!-- Liên hệ -->
    <div class="mt-8 space-y-3">
      <a href="tel:0936 949 690" 
         class="block w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg text-center">
        📞 Gọi ngay
      </a>
      <a href="https://zalo.me/0936949690?src=qr" target="_blank" 
         class="block w-full bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg text-center">
        💬 Nhắn Zalo
      </a>
    </div>
  `;

  // Render ảnh lần đầu
  renderImage();

  // ✅ Lấy các tin khác cùng admin
  const adminPosts = properties.filter(p => p.adminId === property.adminId && p.id != property.id);
  if (adminPosts.length > 0) {
    adminPostsDiv.innerHTML = adminPosts.map(ap => `
      <div class="bg-white shadow rounded-lg p-4 hover:shadow-lg transition">
        <img src="${(ap.images && ap.images[0]) || ap.image || "https://placehold.co/400x250"}" 
             class="w-full h-40 object-cover rounded mb-3">
        <h3 class="font-bold text-lg mb-2">${ap.title}</h3>
        <p class="text-red-600 font-semibold mb-1">${Number(ap.price).toLocaleString()} VNĐ</p>
        <p class="text-sm text-gray-600 mb-2">📍 ${ap.location || ap.address || "Chưa rõ"}</p>
  <a href="property-detail.html?id=${ap.id}" 
   class="inline-block bg-purple-600 text-white px-3 py-1 rounded-lg 
          hover:bg-purple-700 transition text-sm font-medium shadow">
   Xem chi tiết
</a>

      </div>
    `).join("");
  } else {
    adminPostsDiv.innerHTML = `<p class="text-gray-500">Không có tin nào khác từ admin này.</p>`;
  }

  // Ẩn loading, hiện nội dung
  loading.style.display = "none";
  detailDiv.classList.remove("hidden");
});
