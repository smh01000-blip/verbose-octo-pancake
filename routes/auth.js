const express = require('express');
const router = express.Router();
const User = require('../library-system/models/User'); // 기존에 만드신 유저 모델
const bcrypt = require('bcrypt');       // 비밀번호 해시 비교용

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // 1. DB에서 사용자 검색
    const user = await User.findOne({ username });
    if (!user) {
      return res.send('<script>alert("가입되지 않은 아이디입니다."); history.back();</script>');
    }

    // 2. 비밀번호 비교 (DB에 해시화되어 저장된 값과 비교)
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.send('<script>alert("비밀번호가 일치하지 않습니다."); history.back();</script>');
    }

    // 💡 3. 로그인 성공 시 세션에 사용자 정보 저장
    req.session.user = {
      id: user._id,
      username: user.username
    };

    // 로그인 완료 후 도서 목록 페이지로 이동
    res.redirect('/user/books');

  } catch (err) {
    res.status(500).send('로그인 처리 중 오류 발생');
  }
});

// 로그아웃 라우터
router.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login'); // 로그아웃 후 로그인 페이지로 이동
  });
});

module.exports = router;
