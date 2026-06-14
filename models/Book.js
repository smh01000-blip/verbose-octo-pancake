const mongoose = require("mongoose");

const BookSchema = new mongoose.Schema({
    title: String,
    author: String,
    publishedYear: Number,
    isbn: String,
    image: String,
    isAvailable: {type: Boolean,default: true}
});

module.exports = mongoose.model("Book", BookSchema);