const express = require("express");
const postController = require("../controllers/postController");

const router = express.Router();

router.get("/", postController.getAllPosts);
router.get("/posts", postController.getAllPosts);
router.get("/posts/new", postController.getCreatePostPage);
router.post("/posts", postController.createPost);
router.get("/posts/:id", postController.getPostById);
router.get("/posts/:id/edit", postController.getEditPostPage);
router.put("/posts/:id", postController.updatePost);
router.delete("/posts/:id", postController.deletePost);

module.exports = router;
