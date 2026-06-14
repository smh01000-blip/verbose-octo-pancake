const express = require("express");
const session = require("express-session");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

// ❌ 에러가 나던 require("./models/User") 줄을 완전히 지웠습니다!
// 내부에서 직접 유저 스키마와 모델을 정의합니다.
const User = mongoose.models.User || mongoose.model("User", new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true }
}));

// 도서 관련 파일들 불러오기
const Book = require("./models/Book"); 
const userBooksRouter = require("./routes/userBooks");

const app = express();

app.use(express.static("public"));

// 제공해주신 고전 도서 데이터 배열
const initialBooks = [
  {
    title: '그리스 로마 신화',
    author: '에디스 해밀턴',
    publishedYear: 2017,
    isbn: '9791112345678',
    image: '/images/book1.jpg',
    isAvailable: true
  },
  {
    title: '국가론',
    author: '플라톤',
    publishedYear: 2006,
    isbn: '9791112345679',
    image: '/images/book2.jpg',
    isAvailable: true
  },
  {
    title: '삼국유사',
    author: '일연',
    publishedYear: 2008,
    isbn: '9791112345680',
    image: '/images/book3.jpg',
    isAvailable: true
  },
  {
    title: '니코마토스 윤리론',
    author: '아리스토텔레스',
    publishedYear: 2013,
    isbn: '9791112341234',
    image: '/images/book4.jpg',
    isAvailable: true
  },
  {
    title: '키케로의 의무론',
    author: '키케로',
    publishedYear: 2006,
    isbn: '9791112341235',
    image: '/images/book5.jpg',
    isAvailable: true
  },
  {
    title: '춘향전',
    author: '송성욱',
    publishedYear: 2004,
    isbn: '9791112341236',
    image: '/images/book6.jpg',
    isAvailable: true
  },
  {
    title: '통치론',
    author: '존 로크',
    publishedYear: 2017,
    isbn: '9791112341237',
    image: '/images/book7.jpg',
    isAvailable: true
  },
  {
    title: '에밀',
    author: '장 자크 루소',
    publishedYear: 2015,
    isbn: '9791112341238',
    image: '/images/book8.jpg',
    isAvailable: true
  },
  {
    title: '파우스트1',
    author: '요한 볼프강 폰 괴테',
    publishedYear: 1999,
    isbn: '9791112341239',
    image: '/images/book9.jpg',
    isAvailable: true
  },
  {
    title: '종의 기원',
    author: '찰스 로버트 다윈',
    publishedYear: 2019,
    isbn: '9791112341240',
    image: '/images/book10.jpg',
    isAvailable: true
  },
  {
    title: '위대한 유산1',
    author: '찰스 다킨스',
    publishedYear: 2009,
    isbn: '9791112341241',
    image: '/images/book11.jpg',
    isAvailable: true
  },
  {
    title: '돈키호테1',
    author: '미구엘 드 세르반테스',
    publishedYear: 2014,
    isbn: '9791112341244',
    image: '/images/book12.jpg',
    isAvailable: true
  },
  {
    title: '율곡집',
    author: '이이',
    publishedYear: 2013,
    isbn: '9791112341255',
    image: '/images/book13.jpg',
    isAvailable: true
  }
];

// 데이터베이스 연결 및 도서 데이터 주입
mongoose.connect(
    "mongodb://smh01000_db_user:g2y85ndUml9q0pT5@ac-2ec6uzw-shard-00-00.hm9ocbp.mongodb.net:27017,ac-2ec6uzw-shard-00-01.hm9ocbp.mongodb.net:27017,ac-2ec6uzw-shard-00-02.hm9ocbp.mongodb.net:27017/?ssl=true&replicaSet=atlas-mi47xp-shard-0&authSource=admin&appName=Cluster0"
)
.then(async () => {
    console.log("MongoDB 연결 성공");
    
    // DB에 책이 없을 때만 13권을 자동으로 채워넣습니다.
    const count = await Book.countDocuments();
    if (count === 0) {
        await Book.insertMany(initialBooks);
        console.log("고전 도서 데이터 13권 자동 주입 완료!");
    }
})
.catch((err) => {
    console.log("MongoDB 연결 실패:", err);
});

// 미들웨어 설정
app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true })); 

app.use(session({
    secret: "library-secret",
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 } 
}));

// 라우터들
app.get("/", (req, res) => { res.render("login"); });
app.get("/register", (req, res) => { res.render("register"); });

app.post("/register", async (req, res) => {
    try {
        const hashedPassword = await bcrypt.hash(req.body.password, 10);
        await User.create({ username: req.body.username, password: hashedPassword });
        res.send("<script>alert('회원가입 성공!'); location.href='/login';</script>");
    } catch (err) {
        res.status(500).send("회원가입 중 오류 발생");
    }
});

app.get("/login", (req, res) => {

    const error = req.query.error || "";

    res.render("login", {
        error
    });

});

app.post("/login", async (req, res) => {
    try {
        const user = await User.findOne({ username: req.body.username });
        if (!user) {
    return res.redirect("/login?error=존재하지 않는 아이디입니다.");
}


        const result = await bcrypt.compare(req.body.password, user.password);
        if (!result) {
    return res.redirect("/login?error=비밀번호가 틀렸습니다.");
}

        req.session.user = { id: user._id, username: user.username };
        res.send("<script>alert('로그인 성공!'); location.href='/user/books';</script>");
    } catch (err) {
        res.status(500).send("로그인 처리 중 오류 발생");
    }
});

app.use("/user/books", userBooksRouter);


app.get("/logout", (req, res) => {
    req.session.destroy(() => {
        res.send("<script>alert('로그아웃 되었습니다.'); location.href='/login';</script>");
    });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

app.get("/book/:id", async (req, res) => {

    const book = await Book.findById(req.params.id);

    res.render("bookDetail", {
        book
    });

});

app.post("/rent/:id", async (req, res) => {

    const book = await Book.findById(req.params.id);

    if (!book.isAvailable) {
        return res.send("이미 대여중인 책입니다.");
    }

    book.isAvailable = false;

    await book.save();

    res.send(`
        <script>
            alert("대여 완료!");
            location.href="/user/books";
        </script>
    `);
});