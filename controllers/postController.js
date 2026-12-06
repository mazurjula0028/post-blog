const mongoose = require("mongoose");
const Post = require("../models/postModel");

// GET / — список усіх постів (із підтримкою пошуку)
const getAllPosts = async (req, res, next) => {
  try {
    const searchQuery = (req.query.q || "").trim();
    let filter = {};

    if (searchQuery) {
      const escaped = searchQuery.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      filter = {
        $or: [{ title: regex }, { description: regex }, { author: regex }],
      };
    }

    const posts = await Post.find(filter).sort({ createdAt: -1 });

    res.render("index", {
      pageTitle: "Усі пости | Post Blog",
      posts,
      searchQuery,
    });
  } catch (error) {
    next(error);
  }
};

// GET /posts/new — сторінка створення нового поста
const getCreatePostPage = (req, res) => {
  res.render("create", {
    pageTitle: "Новий пост | Post Blog",
    post: { title: "", description: "", author: "Мазур Юлія" },
    errorMessage: null,
  });
};

// POST /posts — створення поста в MongoDB
const createPost = async (req, res, next) => {
  const { title = "", description = "", author = "" } = req.body;

  if (!title.trim() || !description.trim() || !author.trim()) {
    return res.status(400).render("create", {
      pageTitle: "Новий пост | Post Blog",
      post: { title, description, author },
      errorMessage: "Будь ласка, заповніть усі поля (назва, опис та автор).",
    });
  }

  try {
    await Post.create({
      title: title.trim(),
      description: description.trim(),
      author: author.trim(),
    });
    res.redirect("/");
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors)
        .map((e) => e.message)
        .join(" ");
      return res.status(400).render("create", {
        pageTitle: "Новий пост | Post Blog",
        post: { title, description, author },
        errorMessage: messages,
      });
    }
    next(error);
  }
};

// GET /posts/:id — перегляд одного поста
const getPostById = async (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(404).render("error", {
      pageTitle: "Пост не знайдено | Post Blog",
      statusCode: 404,
      message: "Пост із таким ідентифікатором не знайдено.",
    });
  }

  try {
    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).render("error", {
        pageTitle: "Пост не знайдено | Post Blog",
        statusCode: 404,
        message: "Пост не знайдено або його було видалено.",
      });
    }

    res.render("post", {
      pageTitle: `${post.title} | Post Blog`,
      post,
    });
  } catch (error) {
    next(error);
  }
};

// GET /posts/:id/edit — форма редагування поста
const getEditPostPage = async (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(404).render("error", {
      pageTitle: "Пост не знайдено | Post Blog",
      statusCode: 404,
      message: "Пост із таким ідентифікатором не знайдено.",
    });
  }

  try {
    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).render("error", {
        pageTitle: "Пост не знайдено | Post Blog",
        statusCode: 404,
        message: "Пост не знайдено.",
      });
    }

    res.render("edit", {
      pageTitle: `Редагувати: ${post.title} | Post Blog`,
      post,
      errorMessage: null,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /posts/:id — збереження змін поста
const updatePost = async (req, res, next) => {
  const { id } = req.params;
  const { title = "", description = "", author = "" } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(404).render("error", {
      pageTitle: "Пост не знайдено | Post Blog",
      statusCode: 404,
      message: "Пост із таким ідентифікатором не знайдено.",
    });
  }

  if (!title.trim() || !description.trim() || !author.trim()) {
    return res.status(400).render("edit", {
      pageTitle: "Редагувати пост | Post Blog",
      post: { _id: id, title, description, author },
      errorMessage: "Усі поля є обов'язковими для заповнення.",
    });
  }

  try {
    const updatedPost = await Post.findByIdAndUpdate(
      id,
      {
        title: title.trim(),
        description: description.trim(),
        author: author.trim(),
      },
      { new: true, runValidators: true }
    );

    if (!updatedPost) {
      return res.status(404).render("error", {
        pageTitle: "Пост не знайдено | Post Blog",
        statusCode: 404,
        message: "Пост не знайдено.",
      });
    }

    res.redirect(`/posts/${updatedPost._id}`);
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors)
        .map((e) => e.message)
        .join(" ");
      return res.status(400).render("edit", {
        pageTitle: "Редагувати пост | Post Blog",
        post: { _id: id, title, description, author },
        errorMessage: messages,
      });
    }
    next(error);
  }
};

// DELETE /posts/:id — видалення поста
const deletePost = async (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(404).render("error", {
      pageTitle: "Пост не знайдено | Post Blog",
      statusCode: 404,
      message: "Пост із таким ідентифікатором не знайдено.",
    });
  }

  try {
    await Post.findByIdAndDelete(id);
    res.redirect("/");
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllPosts,
  getCreatePostPage,
  createPost,
  getPostById,
  getEditPostPage,
  updatePost,
  deletePost,
};
