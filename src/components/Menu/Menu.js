import React from "react";
import { useNavigate } from "react-router-dom";
import style from "./menu.module.css";
import logo from "../../images/logo.png"; // مسیر نسبت به فایل JSX


export default function Menu() {
  const navigate = useNavigate();

  return (
    <div className={style.dashboard_navbar}>
    <img src={logo} className={style.dashborad_icon} alt="Logo" />

    <div className={style.navbar_container}>
      <button onClick={() => navigate("/user-panel")}>پنل کاربری</button>
      <button onClick={() => navigate("/reservation")}>رزرو غذا</button>
      <button onClick={() => navigate("/requests")}>درخواست‌ها</button>
      <button onClick={() => navigate("/courses")}>لیست دروس</button>
      <button onClick={() => navigate("/finance")}>پرداخت‌ها و امور مالی</button>
      <button onClick={() => navigate("/announcement")}>پیام‌ها و اطلاعیه‌ها</button>
    </div>
    </div>
  );
}
