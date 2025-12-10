const mongoose = require("mongoose");
const http = require("http");
const fs = require("fs");
const path = require("path");
const querystring = require("querystring");
const bcrypt = require("bcrypt");
const { Food, User, Reserve, Request, SemesterCourse, Transaction } = require("./db");

// تعریف درس‌ها برای هر نیمسال
	const defaultCoursesForFirstSemester = [
		{
			index: 1,
			code: "55033",
			name: "ریاضی ۱",
			units: 3,
			groupCode: "01",
			teacher: "دکتر رضایی",
			examDate: "1404/10/10",
			examTime: "08:00",
		},
		{
			index: 2,
			code: "55023",
			name: "فیزیک ۱",
			units: 3,
			groupCode: "02",
			teacher: "دکتر احمدی",
			examDate: "1404/10/15",
			examTime: "10:00",
		},
		{
			index: 3,
			code: "55021",
			name: "زبان عمومی",
			units: 2,
			groupCode: "01",
			teacher: "دکتر معصومی",
			examDate: "1404/10/17",
			examTime: "12:00",
		},
	];

	const defaultCoursesForSecondSemester = [
		{
			index: 1,
			code: "55032",
			name: "ریاضی ۲",
			units: 3,
			groupCode: "01",
			teacher: "دکتر رضایی",
			examDate: "1405/03/10",
			examTime: "08:00",
		},
		{
			index: 2,
			code: "55040",
			name: "شیمی عمومی",
			units: 3,
			groupCode: "01",
			teacher: "دکتر کریمی",
			examDate: "1405/03/15",
			examTime: "10:00",
		},
	];

	const defaultCoursesForThirdSemester = [
		{
			index: 1,
			code: "30450",
			name: "مبانی کامپیوتر",
			units: 3,
			groupCode: "01",
			teacher: "دکتر حسینی",
			examDate: "1405/09/05",
			examTime: "09:00",
		},
	];

	const defaultCoursesForFourthSemester = [
		{
			index: 1,
			code: "30410",
			name: "زبان تخصصی",
			units: 2,
			groupCode: "01",
			teacher: "دکتر معصومی",
			examDate: "1405/12/01",
			examTime: "13:00",
		},
	];

	// آرایه نیمسال‌ها با درس‌هاشون
	const semesters = [
		{ code: "1403-1404 (1)", courses: defaultCoursesForFirstSemester },
		{ code: "1403-1404 (2)", courses: defaultCoursesForSecondSemester },
		{ code: "1402-1403 (1)", courses: defaultCoursesForThirdSemester },
		{ code: "1402-1403 (2)", courses: defaultCoursesForFourthSemester },
	];

	  const transactions = [
    { date: "2025/07/01", amount: 500000, description: "شهریه ترم 2" },
    { date: "2025/07/15", amount: 700000, description: "شهریه ترم 3" },
    { date: "2025/07/20", amount: 200000, description: "شهریه ترم 4" },
  ];

// To read html and css files

function serveFile(filePath, contentType, res) {
	fs.readFile(filePath, (err, data) => {
		if (err) {
			res.writeHead(500, { "Content-Type": "text/plain" });
			res.end("Internal Server Error");
		} else {
			res.writeHead(200, { "Content-Type": contentType });
			res.end(data);
		}
	});
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {

	// console.log("New request received:", req.method, req.url);

	// To load index.html
	if (req.url === "/" && req.method === "GET") {
		serveFile(
			path.join(__dirname, "public", "index.html"),
			"text/html",
			res
		);
	}
	// ========================== login - sign up ======================================================================
	// To load signup.html
	else if (req.url === "/signup" && req.method === "GET") {
		serveFile(
			path.join(__dirname, "public", "signup.html"),
			"text/html",
			res
		);
	}

	// To load login.html
	else if (req.url === "/login" && req.method === "GET") {
		serveFile(
			path.join(__dirname, "public", "login.html"),
			"text/html",
			res
		);
	}
	
	// to sign up
	else if (req.url === "/signup" && req.method === "POST") {
		let body = "";
		req.on("data", (chunk) => {
			body += chunk.toString();
		});

		req.on("end", async () => {
			try {
				const data = querystring.parse(body);
				const { fullname, username, email, password } = data;

				// بررسی وجود کاربر
				const userExistence = await User.findOne({ username });
				if (userExistence) {
					res.writeHead(400, { "Content-Type": "application/json" });
					res.end(JSON.stringify({ message: "User Exists!" }));
					return;
				}

				// هش کردن پسورد
				const hashedPassword = await bcrypt.hash(password, 10);

				// ایجاد کاربر جدید
				const newUser = new User({
					fullname,
					username,
					email,
					password: hashedPassword,
				});

				await newUser.save();

		
				// ذخیره نیمسال‌ها و دروس مربوط به هرکدوم برای کاربر جدید
				for (const semester of semesters) {
					await SemesterCourse.create({
						userId: newUser._id,
						semester: semester.code,
						courses: semester.courses,
					});
				}

				for (const transaction of transactions){
					await Transaction.create({
						userId: newUser._id,
						date: transaction.date,
						amount: transaction.amount,
						description: transaction.description
					})
				}

				res.writeHead(200, { "Content-Type": "application/json" });
				res.end(JSON.stringify({ message: "Signup Successful!" }));
			} catch (err) {
				console.error("Signup Error:", err);
				res.writeHead(500, { "Content-Type": "application/json" });
				res.end(
					JSON.stringify({
						message: "Signup failed!",
						error: err.message,
					})
				);
			}
		});
	}

	// To get data from form in login.html => user info : username , password
	else if (req.url === "/login" && req.method === "POST") {
		let body = "";
		req.on("data", (chunk) => {
			body += chunk.toString();
		});

		req.on("end", async () => {
			try {
				const data = querystring.parse(body);
				const { username, password } = data;

				// Checking db for user
				const user = await User.findOne({ username });

				// Returning not found error if there is no user with given username
				if (!user) {
					res.writeHead(400, { "Content-Type": "application/json" });
					res.end(JSON.stringify({ message: "User Not Found!" }));
					return;
				}

				// Returning error if password is wrong
				const isMatch = await bcrypt.compare(password, user.password);
				if (!isMatch) {
					res.writeHead(400, { "Content-Type": "application/json" });
					res.end(JSON.stringify({ message: "Wrong Password!" }));
					return;
				}

				res.writeHead(200, { "Content-Type": "application/json" });
				res.end(
					JSON.stringify({
						message: "Login Successful!",
						id: user.id,
					})
				);
			} catch (err) {
				console.error("Login Error:", err);
				res.writeHead(500, { "Content-Type": "application/json" });
				res.end(JSON.stringify({ message: "Login Failed!" }));
			}
		});
	}

	// To request for user data
	else if (req.url.startsWith("/api/user/") && req.method === "GET") {
		const userId = req.url.split("/")[3];

		if (!userId) {
			res.writeHead(400, { "Content-Type": "application/json" });
			res.end(JSON.stringify({ message: "User ID is required" }));
			return;
		}

		User.findById(userId)
			.select("-password")
			.then((user) => {
				if (!user) {
					res.writeHead(404, { "Content-Type": "application/json" });
					res.end(JSON.stringify({ message: "User not found" }));
					return;
				}
				res.writeHead(200, { "Content-Type": "application/json" });
				res.end(JSON.stringify(user));
			})
			.catch((err) => {
				console.error("Error fetching user by ID:", err);
				res.writeHead(500, { "Content-Type": "application/json" });
				res.end(JSON.stringify({ message: "خطا در دریافت کاربر" }));
			});
	}

	// To update user data
	else if (req.url.startsWith("/api/user/") && req.method === "PUT") {
		const userId = req.url.split("/")[3];

		let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });

    req.on('end', async () => {
      try {
        const data = JSON.parse(body);

        // Validate input
        if (!data.username || typeof data.username !== 'string') {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ message: 'نام کاربری معتبر نیست' }));
        }

        const updateFields = {
          username: data.username,
        };

        if (data.password) {
          // Hash new password before saving
          const saltRounds = 10;
          const hashedPassword = await bcrypt.hash(data.password, saltRounds);
          updateFields.password = hashedPassword;
        }

        const updatedUser = await User.findByIdAndUpdate(userId, updateFields, { new: true, runValidators: true });

        if (!updatedUser) {
          res.writeHead(404, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ message: 'کاربر یافت نشد' }));
        }

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: 'اطلاعات با موفقیت بروزرسانی شد' }));

      } catch (err) {
        console.error('Error updating user:', err);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: 'خطا در بروزرسانی اطلاعات' }));
      }
    });
	}
	// ========================== dashboard ============================================================================
	// To load dashboard.html
	else if (req.url === "/dashboard" && req.method === "GET") {
  serveFile(path.join(__dirname, "public","dashboard.html"), "text/html", res);
	}

	// ویرایش نام کاربری و ایمیل
	else if (req.url === "/api/users/update-profile" && req.method === "PUT") {
		let body = "";
		req.on("data", chunk => body += chunk);
		req.on("end", async () => {
			try {
				const { userId, username, email } = JSON.parse(body);

				const user = await User.findById(userId);
				if (!user) return sendJson(res, 404, { success: false, message: "کاربر پیدا نشد" });

				user.username = username || user.username;
				user.email = email || user.email;

				await user.save();
				sendJson(res, 200, { success: true, message: "اطلاعات با موفقیت به‌روزرسانی شد" });

			} catch (err) {
				console.error("Error in /update-profile:", err);
				sendJson(res, 500, { success: false, message: "خطای داخلی سرور" });
			}
		});
	}

	// تغییر رمز عبور
	else if (req.url === "/api/users/change-password" && req.method === "PUT") {
		let body = "";
		req.on("data", chunk => body += chunk);
		req.on("end", async () => {
  try {
    const { userId, currentPassword, newPassword } = JSON.parse(body);

    // اول چک کن کاربر وجود داره
    const user = await User.findById(userId);
    if (!user) return sendJson(res, 404, { success: false, message: "کاربر پیدا نشد" });

    // اعتبارسنجی اولیه
    if (!currentPassword || !newPassword)
      return sendJson(res, 400, { success: false, message: "رمزهای عبور نمی‌توانند خالی باشند" });

    if (currentPassword === newPassword)
      return sendJson(res, 400, { success: false, message: "رمز جدید نمی‌تواند با رمز فعلی یکسان باشد" });

    // اینجا دیگه کاربر داریم → حالا مقایسه کن
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch)
      return sendJson(res, 400, { success: false, message: "رمز عبور فعلی نادرست است" });

    // تغییر رمز
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();

    sendJson(res, 200, { success: true, message: "رمز عبور با موفقیت تغییر یافت" });
			} catch (err) {
				sendJson(res, 500, { success: false, message: "خطا در تغییر رمز عبور" });
			}
		});
	}

	else if (req.url.startsWith("/api/users/") && req.method === "GET") {
		const id = req.url.split("/").pop();

		(async () => {
			try {
				const user = await User.findById(id);
				if (!user) {
					res.writeHead(404, { "Content-Type": "application/json" });
					return res.end(JSON.stringify({ success: false, message: "کاربر یافت نشد" }));
				}

				res.writeHead(200, { "Content-Type": "application/json" });
				res.end(JSON.stringify({ success: true, user }));
			} catch (err) {
				res.writeHead(500, { "Content-Type": "application/json" });
				res.end(JSON.stringify({ success: false, message: "خطای سرور", error: err.message }));
			}
		})();  
	}

	// ==================== food - reserve - credit ====================================================================

	// To load food.html
	else if (req.url === "/Food" && req.method === "GET") {
		serveFile(
			path.join(__dirname, "public", "food.html"),
			"text/html",
			res
		);
	}

	// To request for food data
	else if (req.url === "/api/foods" && req.method === "GET") {
		Food.find()
			.then((foods) => {
				const foodsWithBase64Images = foods.map((food) => ({
					restaurant : food.restaurant,
					name: food.name,
					price: food.price,
					image: `data:${
						food.image.contentType
					};base64,${food.image.data.toString("base64")}`,
				}));
				res.writeHead(200, { "Content-Type": "application/json" });
				res.end(JSON.stringify(foodsWithBase64Images));
			})
			.catch((err) => {
				console.error("Error fetching foods:", err);
				res.writeHead(500, { "Content-Type": "application/json" });
				res.end(
					JSON.stringify({ message: "خطا در دریافت لیست غذاها" })
				);
			});
	}

	// To get reserves 
	else if (req.url.startsWith("/api/reserves") && req.method === "GET") {
		const urlObj = new URL(req.url, `http://${req.headers.host}`);
		const userId = urlObj.searchParams.get("userId");
		

		Reserve.find({ userId })
			.then((reserves) => {
				res.writeHead(200, { "Content-Type": "application/json" });
				res.end(JSON.stringify(reserves));
			})
			.catch((err) => {
				console.error("Error loading reserves:", err);
				res.writeHead(500);
				res.end(JSON.stringify({ message: "خطا در دریافت رزروها" }));
			});
	}

	// To delete reserve
	else if (req.url.startsWith("/api/reserves/") && req.method === "DELETE") {
		const parts = req.url.split("/");
		const id = parts[parts.length - 1];

		if (!id || id === "reserves") {
			res.writeHead(400, { "Content-Type": "application/json" });
			return res.end(JSON.stringify({ message: "آیدی رزرو معتبر نیست" }));
		}

		(async () => {
			try {
				const reserve = await Reserve.findById(id);
				if (!reserve) {
					res.writeHead(404, { "Content-Type": "application/json" });
					return res.end(JSON.stringify({ message: "رزرو یافت نشد" }));
				}

				const user = await User.findById(reserve.userId);
				if (user) {
					user.credit += reserve.price;
					await user.save();
				}

				await reserve.deleteOne();

				res.writeHead(200, { "Content-Type": "application/json" });
				res.end(JSON.stringify({ message: "رزرو حذف شد", credit: user?.credit }));
			} catch (err) {
				console.error("Error deleting reserve:", err);
				res.writeHead(500, { "Content-Type": "application/json" });
				res.end(JSON.stringify({ message: "خطا در حذف رزرو" }));
			}
		})();
	}

	// To reserve food
else if (req.url === "/api/reserve" && req.method === "POST") {
  let body = "";
  req.on("data", chunk => body += chunk);
  req.on("end", async () => {
    try {
      const data = JSON.parse(body);

      const user = await User.findById(data.userId);
      if (!user) {
        res.writeHead(404, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ message: "کاربر یافت نشد" }));
      }

      // بررسی موجودی کافی
      if (user.credit < data.price) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ message: "موجودی کافی نیست" }));
      }

      const reserveDate = new Date(data.reserveDate);

      // بررسی اینکه رزرو مشابه (رستوران + تاریخ) وجود نداشته باشد
      const existingReserve = await Reserve.findOne({
        userId: data.userId,
        restaurantName: data.restaurantName,
        reserveDate: reserveDate
      });

      if (existingReserve) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ message: "رزرو در این رستوران و تاریخ قبلاً انجام شده" }));
      }

      // بررسی اینکه کاربر در همان تاریخ (بدون توجه به رستوران) رزوی نداشته باشد
      const sameDateReserve = await Reserve.findOne({
        userId: data.userId,
        reserveDate: reserveDate
      });

      if (sameDateReserve) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ message: "شما قبلاً در این تاریخ رزروی ثبت کرده‌اید" }));
      }

      // کسر موجودی و ذخیره رزرو
      user.credit -= data.price;
      await user.save();

      const newReserve = new Reserve({
        userId: data.userId,
        foodName: data.foodName,
        price: data.price,
        restaurantName: data.restaurantName,
        reserveDate: reserveDate,
      });

      await newReserve.save();

      res.writeHead(201, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: "رزرو با موفقیت انجام شد" }));
    } catch (err) {
      console.error("Error saving reserve:", err);
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: "خطا در ذخیره رزرو" }));
    }
  });
}



	// To load credit.html
	else if (req.url === "/credit" && req.method === "GET") {
		serveFile(
			path.join(__dirname, "public", "credit.html"),
			"text/html",
			res
		);
	}

	// to get user credit
	else if(req.url.startsWith("/api/credit") && req.method==="GET"){
	(async () => {
      try {
        const userId = new URL(req.url, `http://${req.headers.host}`).searchParams.get("userId");
        const user = await User.findById(userId);
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ credit: user.credit }));
      } catch (err) {
        console.error("Error fetching credit:", err);
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ message: "خطا در دریافت موجودی" }));
      }
    })();
	}

	// to encrease credit
	else if (req.url === "/api/credit/increase" && req.method === "POST") {
		let body = "";
		req.on("data", chunk => body += chunk);
		req.on("end", async () => {
			try {
				const data = JSON.parse(body);
				const user = await User.findById(data.userId);
				if (!user) {
					res.writeHead(404, { "Content-Type": "application/json" });
					return res.end(JSON.stringify({ message: "کاربر یافت نشد" }));
				}

				user.credit = (user.credit || 0) + data.amount;
				await user.save();

				res.writeHead(200, { "Content-Type": "application/json" });
				res.end(JSON.stringify({ message: "موجودی با موفقیت افزایش یافت", credit: user.credit }));
			} catch (err) {
				console.error("Error updating credit:", err);
				res.writeHead(500, { "Content-Type": "application/json" });
				res.end(JSON.stringify({ message: "خطا در افزایش موجودی" }));
			}
		});
	}

	// ======================= requests ======================================================================

	// To load requests.html
	else if (req.url === "/requests" && req.method === "GET") {
		serveFile(
			path.join(__dirname, "public", "requests.html"),
			"text/html",
			res
		);
	}

	// submit request
	else if (req.url === "/submit-request" && req.method === "POST") {
	let body = "";

	req.on("data", (chunk) => {
		body += chunk.toString();
	});

	req.on("end", async () => {
		try {
			const data = querystring.parse(body);
			const { userId, title, body: requestBody } = data;

			// بررسی مقادیر
			if (!userId || !title || !requestBody) {
				res.writeHead(400, { "Content-Type": "application/json" });
				res.end(JSON.stringify({ message: "اطلاعات ناقص است!" }));
				return;
			}

			const newRequest = new Request({
				userId,
				title,
				body: requestBody,
			});

			await newRequest.save();

			res.writeHead(200, { "Content-Type": "application/json" });
			res.end(JSON.stringify({ message: "درخواست با موفقیت ثبت شد!" }));
		} catch (err) {
			console.error("Request Save Error:", err);
			res.writeHead(500, { "Content-Type": "application/json" });
			res.end(JSON.stringify({ message: "خطا در ثبت درخواست!" }));
		}
	});
	}

	// to get user's requests
	else if (req.url.startsWith("/get-requests") && req.method === "GET") {
		const urlObj = new URL(req.url, `http://${req.headers.host}`);
		const userId = urlObj.searchParams.get("userId");
		

		Request.find({ userId })
			.then((requests) => {
				res.writeHead(200, { "Content-Type": "application/json" });
				res.end(JSON.stringify(requests));
			})
			.catch((err) => {
				console.error("Error loading requests:", err);
				res.writeHead(500);
				res.end(JSON.stringify({ message: "خطا در دریافت رزروها" }));
			});
	}

	// ======================= cources ======================================================================

	// To load courses.html
	else if (req.url === "/courses" && req.method === "GET") {
		serveFile(
			path.join(__dirname, "public", "courses.html"),
			"text/html",
			res
		);
	}

	else if (req.url.startsWith("/get-courses") && req.method === "POST") {
		let body = "";
		req.on("data", (chunk) => {
			body += chunk.toString();
		});

		req.on("end", async () => {
			try {
				const data = JSON.parse(body);
				const { userId, semester } = data;
				console.log("data",data)

				const { SemesterCourse } = require("./db");
				const semesterData = await SemesterCourse.findOne({ userId, semester });
				

				if (!semesterData) {
					res.writeHead(404, { "Content-Type": "application/json" });
					res.end(JSON.stringify({ message: "No data found for this semester." }));
					return;
				}

				res.writeHead(200, { "Content-Type": "application/json" });
				res.end(JSON.stringify({ courses: semesterData.courses }));
			} catch (err) {
				console.error("Fetch Courses Error:", err);
				res.writeHead(500, { "Content-Type": "application/json" });
				res.end(JSON.stringify({ message: "Failed to fetch courses." }));
			}
		});
	}

	// ======================= finance ======================================================================

	else if(req.url.startsWith("/api/balance") && req.method==="GET"){
		(async () => {
      try {
        const userId = new URL(req.url, `http://${req.headers.host}`).searchParams.get("userId");
        const user = await User.findById(userId);
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ balance: user.balance }));
				// console.log(user.balance)
      } catch (err) {
        console.error("Error fetching balance:", err);
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ message: "خطا در دریافت موجودی" }));
      }
    })();
	}

		// to encrease credit
	else if (req.url === "/api/balance/increase" && req.method === "POST") {
		let body = "";
		req.on("data", chunk => body += chunk);
		req.on("end", async () => {
			try {
				const data = JSON.parse(body);
				const user = await User.findById(data.userId);
				if (!user) {
					res.writeHead(404, { "Content-Type": "application/json" });
					return res.end(JSON.stringify({ message: "کاربر یافت نشد" }));
				}

				user.balance = (user.balance || 0) + data.amount;
				await user.save();

				res.writeHead(200, { "Content-Type": "application/json" });
				res.end(JSON.stringify({ message: "موجودی با موفقیت افزایش یافت", balance: user.balance }));
			} catch (err) {
				console.error("Error updating balance:", err);
				res.writeHead(500, { "Content-Type": "application/json" });
				res.end(JSON.stringify({ message: "خطا در افزایش موجودی" }));
			}
		});
	}

	// to get user's transacrions
	else if (req.url.startsWith("/get-transactions") && req.method === "GET") {
		const urlObj = new URL(req.url, `http://${req.headers.host}`);
		const userId = urlObj.searchParams.get("userId");
		

		Transaction.find({ userId })
			.then((transacrions) => {
				res.writeHead(200, { "Content-Type": "application/json" });
				res.end(JSON.stringify(transacrions));
				console.log("server transactions: ", transacrions)
			})
			.catch((err) => {
				console.error("Error loading transactions:", err);
				res.writeHead(500);
				res.end(JSON.stringify({ message: "خطا در دریافت رزروها" }));
			});
	}

	// ======================= css - image - js ==============================================================

	// To load css files
	else if (req.url.endsWith(".css")) {
		serveFile(path.join(__dirname, "public", req.url), "text/css", res);
	}

	// To load images. It checks the extension and assign them to correct type of image.
	else if (req.url.match(/\.(jpg|jpeg|png|gif|svg)$/)) {
		const ext = path.extname(req.url).toLowerCase();
		const types = {
			".jpg": "image/jpeg",
			".jpeg": "image/jpeg",
			".png": "image/png",
			".gif": "image/gif",
			".svg": "image/svg+xml",
		};

		const filePath = path.join(__dirname, "public", req.url);
		const contentType = types[ext] || "application/octet-stream";
		serveFile(filePath, contentType, res);
	}

	// To load js files in public
	else if (req.url.endsWith(".js")) {
		serveFile(
			path.join(__dirname, "public", req.url),
			"application/javascript",
			res
		);
	}

	// To load js files out of public
	else if (req.url.endsWith(".js")) {
		serveFile(
			path.join(__dirname, "", req.url),
			"application/javascript",
			res
		);
	}

	// To update username and/or password
	else if (req.url === "/update-profile" && req.method === "POST") {
		let body = "";
		req.on("data", (chunk) => {
			body += chunk.toString();
		});

		req.on("end", async () => {
			try {
				const data = JSON.parse(body);
				const { username, newPassword } = data;

				// This username is the new username user wants to set
				const existingUser = await User.findOne({ username });

				// Prevent duplication if user is trying to change their username
				if (existingUser && existingUser.username !== username) {
					res.writeHead(400, { "Content-Type": "application/json" });
					res.end(
						JSON.stringify({
							message: "این نام کاربری قبلاً ثبت شده است.",
						})
					);
					return;
				}

				// Get the current username from localStorage (sent manually in body or cookie in real apps)
				const currentUsername = req.headers["x-current-username"];
				const user = await User.findOne({ username: currentUsername });

				if (!user) {
					res.writeHead(404, { "Content-Type": "application/json" });
					res.end(JSON.stringify({ message: "کاربر یافت نشد." }));
					return;
				}

				// Update username if changed
				if (username && username !== currentUsername) {
					user.username = username;
				}

				// Update password if requested
				if (newPassword) {
					const hashedPassword = await bcrypt.hash(newPassword, 10);
					user.password = hashedPassword;
				}

				await user.save();

				res.writeHead(200, { "Content-Type": "application/json" });
				res.end(
					JSON.stringify({
						message: "پروفایل با موفقیت بروزرسانی شد.",
					})
				);
			} catch (err) {
				console.error("Update profile error:", err);
				res.writeHead(500, { "Content-Type": "application/json" });
				res.end(
					JSON.stringify({ message: "خطا در بروزرسانی پروفایل." })
				);
			}
		});
	}

	// Default
	else {
		res.writeHead(404, { "Content-Type": "text/plain" });
		res.end("Page Not Found");
	}
});

// To listen for server on 3001 port
const PORT = 3001;
server.listen(PORT, () => {
	console.log("Server running at http://localhost:3001");
});
