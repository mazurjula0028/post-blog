require("dotenv").config();

const path = require("path");
const express = require("express");
const methodOverride = require("method-override");
const connectDB = require("./config/db");
const postRoutes = require("./routes/postRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

// Налаштування шаблонізатора EJS
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));

// Локальні змінні, доступні в усіх EJS-шаблонах
app.use((req, res, next) => {
  res.locals.appAuthor = "Мазур Юлія";
  res.locals.currentPath = req.path;
  next();
});

// Маршрути
app.use("/", postRoutes);

// Обробка 404
app.use((req, res) => {
  res.status(404).render("error", {
    pageTitle: "404 — Сторінку не знайдено",
    statusCode: 404,
    message: "На жаль, запитувану сторінку не знайдено.",
  });
});

// Глобальний обробник помилок
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render("error", {
    pageTitle: "500 — Помилка сервера",
    statusCode: 500,
    message: "Сталася внутрішня помилка сервера. Спробуйте ще раз пізніше.",
  });
});

// Підключення до MongoDB та запуск сервера
const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
  });
};

startServer();
