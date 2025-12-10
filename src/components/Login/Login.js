import React, { useState } from "react";
import style from "./login.module.css"
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";


export default function Login() {

  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = new URLSearchParams();
    data.append("username", username);
    data.append("password", password);

    try {
      const res = await fetch("/login", {
        method: "POST",
        body: data,
      });

      const result = await res.json();
      alert(result.message);

      if (result.message === "Login Successful!") {
        localStorage.setItem("id", result.id);
        navigate("/user-panel");
      }
    } catch (err) {
      alert("Login Failed!");
      console.error(err);
    }
  };

  return (
    <div className={style.login_container}>
      <div className={style.login_card}>
        <h2>صفحه ورود</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="username"
            placeholder="شماره دانشجویی"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <div className={style.password_wrapper}>
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="رمز عبور"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className={style.eye_btn}
            >
              {showPassword ? <EyeOff size={12} /> : <Eye size={12} />}
              {/* {showPassword ? "نمایش" : "عدم نمایش"} */}

            </button>
          </div>
          <button type="submit" className={style.login_loginbtn}>
            ورود
          </button>
          <button
            type="button"
            onClick={() => navigate("/signup")}
          >
            ثبت نام
          </button>
        </form>
      </div>
    </div>
  );
}