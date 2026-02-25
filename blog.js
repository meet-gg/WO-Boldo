const formModal = document.getElementById("form");
const addBlogBtn = document.getElementById("blogBtn");
const closeBtn = document.getElementsByClassName("close")[0];
const formTitle = document.querySelector("h2");
const form = document.getElementById("blogForm");
const blogGrid = document.querySelector(".blog-grid");
const addBtn = document.querySelector(".add-btn");
// const errorDiv = document.querySelector(".formError");
const pageBody = document.querySelector("body");
const submitFormBtn = document.querySelector(".submit");
const nameError = document.getElementById("nameError");
const emailError = document.getElementById("emailError");
const phoneError = document.getElementById("telError");
const profileImageError = document.getElementById("profileImageError");
const blogTitleError = document.getElementById("BlogTitlesError");
const descriptionError = document.getElementById("descriptionError");
const blogImageError = document.getElementById("blogImageError");
const resetFormBtn = document.querySelector(".reset-form");
let editingBlogId = null;

addBlogBtn.addEventListener("click", function () {
  formTitle.textContent = "Add Blog";
  submitFormBtn.textContent = "Submit";
  openNewBlogForm();
});

closeBtn.addEventListener("click", function () {
  closeForm();
});

window.addEventListener("click", function (event) {
  if (event.target === formModal) {
    closeForm();
  }
});

resetFormBtn.addEventListener("click", function () {
  resetForm();
});
const phoneNumber = document.getElementById("tel");
phoneNumber.addEventListener("input", function () {
  phoneNumber.value = phoneNumber.value.replace(/\D/g, "");
});


// document.addEventListener("DOMContentLoaded", loadBlogs);
window.onload = ()=>{
  loadBlogs();
};

function loadBlogs() {
  let blogs = JSON.parse(localStorageGet("blogs")) || [];
  blogGrid.innerHTML = "";
  blogs.forEach((blog) => addBlogCard(blog));
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  let blogs = JSON.parse(localStorageGet("blogs")) || [];
  // const errorDiv = document.querySelector(".formError");
  // errorDiv.innerText = "";
  clearError();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("tel").value.trim();
  const title = document.getElementById("blog-titles").value.trim();
  const description = document.getElementById("description").value.trim();
  const profileImage = document.getElementById("profile-image").files[0];
  const blogImage = document.getElementById("blog-image").files[0];

  if (profileImage) {
    removeProfileImage.style.display = "inline";
  } else if (blogImage) {
    removeBlogImage.style.display = "inline";
  }

  let isValid = true;

  function showError(msg, element) {
    element.textContent = msg;
    isValid = false;
    // in.focus();
  }

  if (!name) {
    showError("Please enter your name", nameError);
  } else if (!/^[a-zA-Z0-9]{4,20}$/.test(name)) {
    showError("Name must be 4–20 alphanumeric characters", nameError);
  }

  if (!email) {
    showError("Please enter your email", emailError);
  } else if (!email.includes("@") || !email.includes(".")) {
    showError("Invalid email format", emailError);
  }

  if (!phone) {
    showError("Please enter your phone number", phoneError);
  } else if (!/^\d{10}$/.test(phone)) {
    showError("Phone must be exactly 10 digits", phoneError);
  }

  if (profileImage) {
    if (!["image/jpeg", "image/png"].includes(profileImage.type)) {
      showError("Profile image must be JPEG or PNG", profileImageError);
    }
    if (profileImage.size > 2 * 1024 * 1024) {
      showError("Profile image must be under 2MB", profileImageError);
    }
  }

  if (!title) {
    showError("Please enter a blog title", blogTitleError);
  } else if (!/^[a-zA-Z0-9 ]{5,50}$/.test(title)) {
    showError(
      "Title must be 5–50 characters (no special chars)",
      blogTitleError,
    );
  }

  if (!description) {
    showError("Please enter a description", descriptionError);
  } else if (/<\/?[a-z][\s\S]*>/i.test(description)) {
    showError("HTML tags are not allowed", descriptionError);
  } else if (description.length < 50 || description.length > 150) {
    showError("Description must be 50–150 characters", descriptionError);
  }

  if (!editingBlogId && !blogImage) {
    showError("Blog image is required", blogImageError);
  }

  if (blogImage) {
    if (!["image/jpeg", "image/png"].includes(blogImage.type)) {
      showError("Blog image must be JPEG or PNG", blogImageError);
    }
    if (blogImage.size > 5 * 1024 * 1024) {
      showError("Blog image must be under 5MB", blogImageError);
    }
  }

  if (!isValid) {
    // submitBtn.style.color = "rgb(165 159 159)";
    // submitBtn.setAttribute("disabled","")
    return;
  }

  if (editingBlogId) {
    const blogIndex = blogs.findIndex((blog) => blog.id === editingBlogId);
    const blog = blogs.find((blog) => blog.id === editingBlogId);
    blogs[blogIndex] = {
      ...blog,
      name,
      email,
      phone,
      title,
      description,
      profileImage: profileImage ? profileImage.name : blog.profileImage,
      blogImage: blogImage ? blogImage.name : blog.blogImage,
    };

    editingBlogId = null;
  } else {
    const newBlog = {
      id: Date.now(),
      name,
      email,
      phone,
      title,
      description,
      date: new Date().toLocaleString(),
      profileImage: profileImage ? profileImage.name : "u1.png",
      blogImage: blogImage ? blogImage.name : [],
    };

    blogs.push(newBlog);
  }

  // localStorage.setItem("blogs", JSON.stringify(blogs));
  localStorageSave("blogs",blogs);
  resetForm();
  closeForm();
  loadBlogs();
});

function addBlogCard(blog) {
  const card = document.createElement("div");
  card.className = "blog-card";

  card.innerHTML = `
    <img class="blog-card-image" src="assets/${blog.blogImage}" alt="">
    <div class="blog-meta">
      <div class="category-date">
        <span class="category">${blog.title}</span>
        <span class="date">${blog.date}</span>
      </div>
      <div class="edit-delete-icon">
        <div class="icon-btn edit-btn" onclick="updateBlog(${blog.id})">
          <img src="assets/edit.png" alt="">
          <img class="edit-hover" src="assets/edit-hover.png" alt="">
        </div>
        <div class="icon-btn delete-btn" onclick="deleteBlog(${blog.id})">
          <img src="assets/delete.png" alt="">
          <img class="delete-hover" src="assets/delete-hover.png" alt="">
        </div>
      </div>
    </div>
    <p class="blog-text">${blog.description}</p>
    <div class="blog-author">
      <img src="assets/${blog.profileImage}" alt="">
      <div>
        <div>${blog.name}</div>
        <strong>${blog.email}</strong>
        <div class="mobile-number">${blog.phone}</div>
      </div>
    </div>
  `;

  blogGrid.appendChild(card);
}

function deleteBlog(id) {
  let blogs = JSON.parse(localStorageGet("blogs")) || [];
  const index = blogs.findIndex((blog) => blog.id === id);
  if (index === -1) {
    alert("Blog not found!");
    return;
  }

  if (!confirm("Are you sure you want to delete this blog?")) {
    return;
  }

  blogs.splice(index, 1);
  // localStorage.setItem("blogs", JSON.stringify(blogs));
  localStorageSave("blogs",blogs);
  loadBlogs();
}

function updateBlog(id) {
  formTitle.textContent = "Update Blog";
  submitFormBtn.textContent = "Update";
  let blogs = JSON.parse(localStorageGet("blogs")) || [];
  const blog = blogs.find((ele) => ele.id === id);
  if (!blog) return;

  editingBlogId = id;
  openForm();

  document.getElementById("name").value = blog.name;
  document.getElementById("email").value = blog.email;
  document.getElementById("tel").value = blog.phone;
  document.getElementById("blog-titles").value = blog.title;
  document.getElementById("description").value = blog.description;
}

function openNewBlogForm() {
  resetForm();
  openForm();
}

function openForm() {
  formModal.style.display = "block";
  pageBody.style.overflow = "hidden";
  clearError();
}

function closeForm() {
  formModal.style.display = "none";
  pageBody.style.overflow = "auto";
}

function resetForm() {  
  form.reset();
  editingBlogId = null;
  // document.querySelector("#profile-image").value = "";
  // document.querySelector("#blog-image").value = "";
  clearError();
}

const profileImage = document.getElementById("profile-image");
const removeProfileImage = document.querySelector(".remove-profile-image");
removeProfileImage.addEventListener("click", () => {
  profileImage.value = "";
  removeProfileImage.style.display = "none";
});

profileImage.addEventListener("change", () => {
  removeProfileImage.style.display = "inline";
});

const blogImage = document.getElementById("blog-image");
const removeBlogImage = document.querySelector(".remove-blog-image");
removeBlogImage.addEventListener("click", () => {
  blogImage.value = "";
  removeBlogImage.style.display = "none";
});

blogImage.addEventListener("change", () => {
  removeBlogImage.style.display = "inline";
});

function clearError() {
  nameError.innerHTML = "";
  emailError.innerHTML = "";
  phoneError.innerHTML = "";
  profileImageError.innerHTML = "";
  blogTitleError.innerHTML = "";
  descriptionError.innerHTML = "";
  blogImageError.innerHTML = "";
  removeProfileImage.style.display = "none";
  removeBlogImage.style.display = "none";
}

function localStorageSave(key,value){
  localStorage.setItem(key, JSON.stringify(value));
}

function localStorageGet(key){
  return localStorage.getItem(key);
}