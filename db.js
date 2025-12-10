const { default: mongoose } = require("mongoose");

mongoose
	.connect("mongodb://localhost:27017/SignupAndLoginUsers", {
		useNewUrlParser: true,
		useUnifiedTopology: true,
	})
	.then(() => console.log("Connected to MongoDB using Mongoose"))
	.catch((err) => console.error("Connection failed!", err));

// User
// Specifying Schema -- not essential
const userSchema = new mongoose.Schema({
	fullname: String,
	username: String,
	email: String,
	password: String,
	credit: {
		type:Number,
		default:0
	},
  balance: {
		type:Number,
		default:-350000
  }
});

// Creating model using Schema
const User = mongoose.model("User", userSchema);

// --------------------------------------------------------------------------------------

// Reserve
const reserveSchema = new mongoose.Schema({
	userId: String,
	reserveDate: Date,
	foodName: String,
	restaurantName: String,
	price: Number,

});

const Reserve = mongoose.model("Reserve", reserveSchema);

// --------------------------------------------------------------------------------------

// Food
const foodSchema = new mongoose.Schema({
	restaurant: String,
	name: String,
	image: {
		data: Buffer,
		contentType: String,
	},
	price: Number,
});
const Food = mongoose.model("Food", foodSchema);

// --------------------------------------------------------------------------------------

// request
const requestSchema = new mongoose.Schema({
  userId: String,
  title: String,
  body: String,
  status: {
    type: String,
    default: "در حال بررسی", // یا "Pending"
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});
const Request = mongoose.model("Request", requestSchema);

// -------------------------------------------------------------------------------------

// SemesterCourse
const courseSchema = new mongoose.Schema({
  index: Number,        // ردیف
  code: String,         // کد درس
  name: String,         // نام درس
  units: Number,        // تعداد واحد
  groupCode: String,    // کد گروه
  teacher: String,      // نام استاد
  examDate: String,     // تاریخ امتحان (مثلاً "1404/10/20")
  examTime: String      // ساعت امتحان (مثلاً "08:30")
});

const semesterCourseSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  semester: {
    type: String,
    required: true,
  },
  courses: {
    type: [courseSchema],
    default: [],
  },
});

const SemesterCourse = mongoose.model("SemesterCourse", semesterCourseSchema);

//------------------------------------------------------------------------------------

const TransactionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
  amount: Number, 
  description: String
});

const Transaction = mongoose.model("Transaction", TransactionSchema);


module.exports.SemesterCourse =  SemesterCourse ;
module.exports.Request = Request;
module.exports.User = User;
module.exports.Reserve = Reserve;
module.exports.Food = Food;
module.exports.Transaction = Transaction

