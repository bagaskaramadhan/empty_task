
const express = require("express");

const app = express();
const PORT = 3000;

app.use(express.json());

const posts = [
  {
    id: 1,
    title: "Belajar Node.js",
    content: "Node.js adalah runtime JavaScript.",
    author: "Fulan",
    created_at: new Date(),
    deleted_at: null,
  },
  {
    id: 2,
    title: "Belajar Express.js",
    content: "Express adalah framework Node.js.",
    author: "Andi",
    created_at: new Date(),
    deleted_at: null,
  },
  {
    id: 3,
    title: "Belajar JavaScript",
    content: "JavaScript digunakan untuk web development.",
    author: "Budi",
    created_at: new Date(),
    deleted_at: null,
  },
];

// GET 
app.get("/posts", (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.max(1, parseInt(req.query.limit) || 10);

  const activePosts = posts.filter(
    (post) => post.deleted_at === null
  );

  const total = activePosts.length;

  const total_pages = Math.ceil(total / limit);

  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;

  const data = activePosts.slice(startIndex, endIndex);

  return res.status(200).json({
    data,
    pagination: {
      total,
      page,
      limit,
      total_pages,
    },
  });
});


// POST
app.post("/posts", (req, res) => {
  const { title, content, author } = req.body;

  const errors = {};

  if (!title || typeof title !== "string" || !title.trim()) {
    errors.title = "Title wajib diisi dan harus berupa teks.";
  } else if (title.trim().length < 3) {
    errors.title = "Title minimal harus 3 karakter.";
  } else if (title.trim().length > 100) {
    errors.title = "Title maksimal 100 karakter.";
  }

  if (!content || typeof content !== "string" || !content.trim()) {
    errors.content = "Content wajib diisi dan harus berupa teks.";
  } else if (content.trim().length < 10) {
    errors.content = "Content minimal harus 10 karakter.";
  }

  if (!author || typeof author !== "string" || !author.trim()) {
    errors.author = "Author wajib diisi dan harus berupa teks.";
  } else if (/^\d+$/.test(author.trim())) {
    errors.author = "Author tidak boleh hanya berisi angka.";
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      message: "Validasi gagal.",
      errors,
    });
  }

  const newPost = {
    id: posts.length > 0
      ? Math.max(...posts.map((post) => post.id)) + 1
      : 1,
    title: title.trim(),
    content: content.trim(),
    author: author.trim(),
    created_at: new Date(),
    deleted_at: null,
  };

  posts.push(newPost);

  return res.status(201).json({
    message: "Post berhasil dibuat.",
    data: newPost,
  });
});


// PUT
app.put("/posts/:id", (req, res) => {
  const id = Number(req.params.id);

  const { title, content, author } = req.body;

  const post = posts.find(
    (post) => post.id === id && post.deleted_at === null
  );

  if (!post) {
    return res.status(404).json({
      message: "Post tidak ditemukan.",
    });
  }

  const errors = {};

  if (!title || typeof title !== "string" || !title.trim()) {
    errors.title = "Title wajib diisi dan harus berupa teks.";
  } else if (title.trim().length < 3) {
    errors.title = "Title minimal harus 3 karakter.";
  } else if (title.trim().length > 100) {
    errors.title = "Title maksimal 100 karakter.";
  }

  if (!content || typeof content !== "string" || !content.trim()) {
    errors.content = "Content wajib diisi dan harus berupa teks.";
  } else if (content.trim().length < 10) {
    errors.content = "Content minimal harus 10 karakter.";
  }

  if (!author || typeof author !== "string" || !author.trim()) {
    errors.author = "Author wajib diisi dan harus berupa teks.";
  } else if (/^\d+$/.test(author.trim())) {
    errors.author = "Author tidak boleh hanya berisi angka.";
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      message: "Validasi gagal.",
      errors,
    });
  }

  post.title = title.trim();
  post.content = content.trim();
  post.author = author.trim();

  return res.status(200).json({
    message: "Post berhasil diperbarui.",
    data: post,
  });
});



// DELETE
app.delete("/posts/:id", (req, res) => {
  const id = Number(req.params.id);

  const post = posts.find(
    (post) => post.id === id && post.deleted_at === null
  );

  if (!post) {
    return res.status(404).json({
      message: "Post tidak ditemukan.",
    });
  }

  post.deleted_at = new Date();

  return res.status(200).json({
    message: "Post berhasil dihapus.",
    data: post,
  });
});



app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
