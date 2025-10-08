// Load posts from localStorage or set defaults
let storedPosts = JSON.parse(localStorage.getItem("posts"));
let posts;

if (storedPosts && Array.isArray(storedPosts) && storedPosts.length > 0) {
  posts = storedPosts;
} else {
  posts = [
    {
      id: Date.now(),
      title: "Welcome to My Blog",
      content: "This is your first post! Feel free to add more posts using the form above.",
      image: "",
      date: new Date().toLocaleDateString()
    }
  ];
  localStorage.setItem("posts", JSON.stringify(posts));
}

function savePosts() {
  localStorage.setItem("posts", JSON.stringify(posts));
}

// Display all posts
function displayPosts(filter = "") {
  const container = document.getElementById("postsContainer");
  container.innerHTML = "";

  const filteredPosts = posts.filter(post =>
    post.title.toLowerCase().includes(filter.toLowerCase())
  );

  if (filteredPosts.length === 0) {
    container.innerHTML = "<p>No posts found.</p>";
    return;
  }

  filteredPosts.forEach(post => {
    const div = document.createElement("div");
    div.classList.add("post");

    const imgHTML = post.image
      ? `<img src="${post.image}" alt="Post image" class="thumbnail">`
      : "";

    div.innerHTML = `
      ${imgHTML}
      <h2><a href="post.html?id=${post.id}">${post.title}</a></h2>
      <p class="meta">Published on ${post.date}</p>
      <p class="excerpt">${post.content.slice(0, 100)}...</p>
      <div class="post-actions">
        <button class="edit-btn" onclick="editPost(${post.id})">Edit</button>
        <button class="delete-btn" onclick="deletePost(${post.id})">Delete</button>
      </div>
    `;
    container.appendChild(div);
  });
}

// Handle form submit (add or edit)
document.getElementById("postForm").addEventListener("submit", async e => {
  e.preventDefault();

  const id = document.getElementById("postId").value;
  const title = document.getElementById("title").value.trim();
  const content = document.getElementById("content").value.trim();
  const imageInput = document.getElementById("image");

  if (!title || !content) return alert("Please fill out title and content.");

  // Convert image to Base64 if provided
  let imageData = "";
  if (imageInput.files && imageInput.files[0]) {
    imageData = await toBase64(imageInput.files[0]);
  }

  if (id) {
    // Update existing post
    const index = posts.findIndex(p => p.id == id);
    if (index !== -1) {
      posts[index].title = title;
      posts[index].content = content;
      if (imageData) posts[index].image = imageData; // Update image only if new one provided
    }
    resetForm();
  } else {
    // Add new post
    const newPost = {
      id: Date.now(),
      title,
      content,
      image: imageData,
      date: new Date().toLocaleDateString()
    };
    posts.unshift(newPost);
  }

  savePosts();
  displayPosts();
});

// Convert File to Base64
function toBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Delete post
function deletePost(id) {
  if (confirm("Are you sure you want to delete this post?")) {
    posts = posts.filter(p => p.id !== id);
    savePosts();
    displayPosts();
  }
}

// Edit post
function editPost(id) {
  const post = posts.find(p => p.id === id);
  if (!post) return;

  document.getElementById("formHeading").textContent = "Edit Post";
  document.getElementById("title").value = post.title;
  document.getElementById("content").value = post.content;
  document.getElementById("postId").value = post.id;
  document.getElementById("submitBtn").textContent = "Update Post";
  document.getElementById("cancelEditBtn").style.display = "inline-block";
}

// Cancel edit
document.getElementById("cancelEditBtn").addEventListener("click", resetForm);

function resetForm() {
  document.getElementById("formHeading").textContent = "Add a New Post";
  document.getElementById("title").value = "";
  document.getElementById("content").value = "";
  document.getElementById("image").value = "";
  document.getElementById("postId").value = "";
  document.getElementById("submitBtn").textContent = "Add Post";
  document.getElementById("cancelEditBtn").style.display = "none";
}

// Search
document.getElementById("searchInput").addEventListener("keyup", function() {
  displayPosts(this.value);
});

// Initial render
displayPosts();
