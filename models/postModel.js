const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const postSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, "Назва поста є обов'язковою"],
      trim: true,
      maxlength: [150, "Назва не може перевищувати 150 символів"],
    },
    description: {
      type: String,
      required: [true, "Опис поста є обов'язковим"],
      trim: true,
    },
    author: {
      type: String,
      required: [true, "Автор поста є обов'язковим"],
      trim: true,
      maxlength: [80, "Ім'я автора не може перевищувати 80 символів"],
    },
  },
  {
    timestamps: true,
  }
);

const postModel = mongoose.model("postModel", postSchema);

module.exports = postModel;
