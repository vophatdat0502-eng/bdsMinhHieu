document.addEventListener("DOMContentLoaded", () => {
  const postForm = document.getElementById("postForm");
  const imageInput = document.getElementById("images"); // input multiple
  const featuredInput = document.getElementById("featured"); // checkbox
  const tbody = document.getElementById("propertyList");
  const searchInput = document.getElementById("searchInput");

  let properties = JSON.parse(localStorage.getItem("properties")) || [];
  let editingId = null;

  // 👉 Convert ảnh sang base64
  function toBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
    });
  }

  // 👉 Render danh sách tin
  function renderList(list = properties) {
    tbody.innerHTML = "";

    if (list.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" class="text-center py-6 text-gray-500">
            📭 Chưa có tin đăng nào
          </td>
        </tr>
      `;
      return;
    }

    list.forEach((prop, index) => {
      tbody.innerHTML += `
        <tr class="${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'} hover:bg-purple-50 transition">
          <td class="p-3">${prop.id}</td>
          <td class="p-3 font-medium">${prop.title}</td>
          <td class="p-3">${prop.type}</td>
          <td class="p-3 text-purple-600 font-semibold">${Number(prop.price).toLocaleString("vi-VN")} đ</td>
          <td class="p-3">${prop.location}</td>
          <td class="p-3">${prop.area} m²</td>
          <td class="p-3">${prop.date}</td>
          <td class="p-3 text-center space-x-2">
            <button onclick="editPost(${prop.id})" class="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600">Sửa</button>
            <button onclick="deletePost(${prop.id})" class="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600">Xóa</button>
          </td>
        </tr>
      `;
    });
  }

  // 👉 Lưu localStorage
  function saveData() {
    localStorage.setItem("properties", JSON.stringify(properties));
    renderList();
  }

  if (postForm) {
    postForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      // xử lý nhiều ảnh
      let images = [];
      if (imageInput.files.length > 0) {
        for (let file of imageInput.files) {
          const base64 = await toBase64(file);
          images.push(base64);
        }
      }

      // lấy dữ liệu form
      const title = document.getElementById("title").value.trim();
      const description = document.getElementById("description").value.trim();
      const type = document.getElementById("type").value;
      const price = Number(document.getElementById("price").value);
      const address = document.getElementById("address").value; // giờ là select
      const area = document.getElementById("area").value;
      const rooms = document.getElementById("rooms").value;
      const featured = featuredInput.checked;

      // location = chính address (vì address là select khu vực)
      const location = address.toLowerCase();

      if (editingId) {
  // update
  let index = properties.findIndex(p => p.id === editingId);
  properties[index] = {
    ...properties[index],
    title,
    description,
    type,
    price,
    address,
    location,
    area,
    rooms,
    images: images.length ? images : properties[index].images,
    featured,
    createdAt: new Date().toISOString() // ✅ lưu ISO để nhất quán
  };
  editingId = null;
} else {
  // thêm mới
  const newPost = {
    id: properties.length ? properties[properties.length - 1].id + 1 : 1,
    title,
    description,
    type,
    price,
    address,
    location,
    area,
    rooms,
    images,
    featured,
    createdAt: new Date().toISOString() // ✅ lưu ISO
  };
  properties.push(newPost);
}


      saveData();
      postForm.reset();
    });
  }

  // 👉 Sửa tin
  window.editPost = function (id) {
    const prop = properties.find(p => p.id === id);
    if (!prop) return;

    document.getElementById("title").value = prop.title;
    document.getElementById("description").value = prop.description;
    document.getElementById("type").value = prop.type;
    document.getElementById("price").value = prop.price;
    document.getElementById("address").value = prop.address.toLowerCase();
    document.getElementById("area").value = prop.area;
    document.getElementById("rooms").value = prop.rooms;
    featuredInput.checked = prop.featured;

    editingId = id;
  };

  // 👉 Xóa tin
  window.deletePost = function (id) {
    if (confirm("Bạn có chắc muốn xóa tin này?")) {
      properties = properties.filter(p => p.id !== id);
      saveData();
    }
  };

  // 👉 Tìm kiếm trong admin
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      const keyword = searchInput.value.toLowerCase();
      const filtered = properties.filter(
        p =>
          p.title.toLowerCase().includes(keyword) ||
          p.type.toLowerCase().includes(keyword) ||
          p.location.toLowerCase().includes(keyword)
      );
      renderList(filtered);
    });
  }

  renderList();
});
