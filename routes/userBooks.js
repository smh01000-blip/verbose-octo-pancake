const express = require('express');
const router = express.Router();
const Book = require('../models/Book');
const Rent = require('../models/Rent');

// ⭐ 1. 상단에서 미들웨어 파일을 정확하게 불러왔는지 다시 확인합니다.
const isAuthenticated = require('../middlewares/auth'); 

router.get('/', isAuthenticated, async (req, res) => {
  try {

    const { search } = req.query;

    let query = {};

    if (search) {
      query.title = {
        $regex: search,
        $options: 'i'
      };
    }

    const books = await Book.find(query);

    res.render('user/bookList', {
      books,
      search: search || '',
      username: req.session.user.username
    });

  } catch (err) {
    console.log(err);
    res.status(500).send('도서 목록 오류');
  }
});

// 2. 도서 검색 및 목록 조회 (주소 뒤에 isAuthenticated 가 붙어있어야 튕겨냅니다)
router.get('/mypage', isAuthenticated, async (req, res) => {
  try {

    const myRents = await Rent.find({
      userId: req.session.user.id,
      isReturned: false
    }).populate('bookId');

    console.log("===== 대여목록 =====");
    console.log(myRents);

    res.render('user/mypage', {
      myRents,
      username: req.session.user.username
    });

  } catch (err) {
    console.log(err);
    res.status(500).send('마이페이지를 불러오지 못했습니다.');
  }
});

// 3. 도서 대여 신청하기
router.post('/rent/:id', isAuthenticated, async (req, res) => {
  try {
    const bookId = req.params.id;
    const userId = req.session.user.id; 

    const book = await Book.findById(bookId);
    if (!book || !book.isAvailable) {
      return res.send('<script>alert("이미 대여 중이거나 없는 도서입니다."); history.back();</script>');
    }

    const newRent = new Rent({ userId, bookId });
    await newRent.save();

    book.isAvailable = false; 
    await book.save();

    res.send('<script>alert("대여가 완료되었습니다!"); location.href="/user/books/mypage";</script>');
  } catch (err) {
    res.status(500).send('대여 처리 중 오류가 발생했습니다.');
  }
});


router.post('/return/:id', isAuthenticated, async (req, res) => {
  try {

    const bookId = req.params.id;

    // 현재 사용자의 대여 기록 찾기
    const rent = await Rent.findOne({
      userId: req.session.user.id,
      bookId: bookId,
      isReturned: false
    });

    if (!rent) {
      return res.send(`
        <script>
          alert("대여 기록이 없습니다.");
          history.back();
        </script>
      `);
    }

    // 반납 처리
    rent.isReturned = true;
    await rent.save();

    // 책 상태 변경
    const book = await Book.findById(bookId);

    if (book) {
      book.isAvailable = true;
      await book.save();
    }

    res.send(`
      <script>
        alert("반납이 완료되었습니다!");
        location.href="/user/books/mypage";
      </script>
    `);

  } catch (err) {

    console.log(err);

    res.status(500).send("반납 처리 중 오류 발생");

  }
});

module.exports = router;
