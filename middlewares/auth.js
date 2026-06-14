// 사용자가 로그인했는지 체크하는 미들웨어 (보안 강화 버전)
function isAuthenticated(req, res, next) {
  // 💡 세션이 아예 없거나, 세션 내부에 user 정보가 없거나, user의 id가 없는 경우를 모두 안전하게 체크합니다.
  if (req.session && req.session.user && req.session.user.id) {
    return next(); // 로그인 정보가 확실하게 검증되었으므로 다음 단계(페이지 로딩) 진행
  }
  
  // 로그인 안 되어있으면 경고창을 띄우고 로그인 페이지로 강제 튕겨내기
  return res.send('<script>alert("로그인이 필요한 서비스입니다."); location.href="/login";</script>');
}

module.exports = isAuthenticated;
