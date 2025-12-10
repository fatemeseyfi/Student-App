import React, { useState } from "react";
import style from "./signup.module.css";
import { useNavigate } from "react-router-dom";

export default function Signup() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullname: "",
    username: "",
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const body = new URLSearchParams();
    for (const key in formData) {
      body.append(key, formData[key]);
    }

    try {
      const res = await fetch("/signup", {
        method: "POST",
        body,
      });

      const result = await res.json();

      if (result.message.includes("Signup Successful!")) {
        alert(result.message);
        navigate("/");
      } else {
        alert(result.message);
      }
    } catch (error) {
      alert("Signup failed!");
      console.error(error);
    }
  };

  return (
    <div className={style.signup_container}>
      <div className={style.signup_card}>
        <h2>ثبت نام</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="fullname"
            placeholder="نام و نام خانوادگی"
            required
            value={formData.fullname}
            onChange={handleChange}
          />
          <input
            type="text"
            name="username"
            placeholder="شماره دانشجویی"
            required
            value={formData.username}
            onChange={handleChange}
          />
          <input
            type="email"
            name="email"
            placeholder="ایمیل"
            required
            value={formData.email}
            onChange={handleChange}
          />
          <input
            type="password"
            name="password"
            placeholder="رمز عبور"
            required
            value={formData.password}
            onChange={handleChange}
          />
          <button type="submit" className={style.signup_signupbtn}>
            ثبت نام
          </button>
        </form>
      </div>
    </div>
  );
}