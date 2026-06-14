const mongoose = require('mongoose');

const RentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // 빌린 회원 ID
  bookId: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true }, // 빌린 도서 ID
  rentedAt: { type: Date, default: Date.now },                                  // 대여일
  dueDate: { type: Date, default: () => Date.now() + 7*24*60*60*1000 },          // 반납 예정일 (7일 뒤)
  isReturned: { type: Boolean, default: false }                                 // 반납 완료 여부
});

module.exports = mongoose.model('Rent', RentSchema);
