// addFood.js
const mongoose = require("mongoose");
const { Food } = require("./db");
const fs = require("fs");
const path = require("path");


// اتصال به دیتابیس
mongoose
  .connect("mongodb://localhost:27017/SignupAndLoginUsers", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("Connected to MongoDB using Mongoose"))
  .catch((err) => console.error("Connection failed!", err));


// مسیر فایل عکس (مثلا در همین فولدر)
const imagePath = path.join(__dirname, "\src\\images\\gheyme.png");  // عکس باید اینجا باشه

// خواندن عکس به صورت Buffer
const imageData = fs.readFileSync(imagePath);

// نمونه‌ای از Food
const newFood = new Food({
  restaurant: "رستوران سبحان",
  name: "قیمه",
  price: 120000,
  image: {
    data: imageData,
    contentType: "image/png", // یا "image/png" بسته به نوع فایل
  },
});

// ذخیره در دیتابیس
newFood.save()
  .then(() => {
    console.log("Food added successfully!");
    mongoose.connection.close();
  })
  .catch(err => {
    console.error("Error adding food:", err);
    mongoose.connection.close();
  });
