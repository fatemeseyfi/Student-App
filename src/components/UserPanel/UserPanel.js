import React, { useEffect, useState } from "react";

import Menu from "../Menu/Menu"
import style from "./userPanel.module.css";
import { useNavigate } from "react-router-dom";

export default function UserPanel() {
  const navigate = useNavigate();

  const [user, setUser] = useState({});
  const [editMode, setEditMode] = useState(false);
  const [passwordMode, setPasswordMode] = useState(false);
  const [editUsername, setEditUsername] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const userId = localStorage.getItem("id");

  useEffect(() => {
    if (!userId) {
      navigate("/");
      return;
    }

    fetch(`/api/users/${userId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setUser(data.user);
          setEditUsername(data.user.username);
          setEditEmail(data.user.email);
        } else {
          alert("خطا در دریافت اطلاعات کاربر");
        }
      })
      .catch((err) => {
        console.error(err);
        alert("مشکلی در دریافت اطلاعات وجود دارد");
      });
  }, [userId, navigate]);

  const handleLogout = () => {
    localStorage.removeItem("id");
    navigate("/");
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();

    const res = await fetch("/api/users/update-profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, username: editUsername, email: editEmail }),
    });

    const data = await res.json();
    fetch(`/api/users/${userId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setUser(data.user);
          setEditUsername(data.user.username);
          setEditEmail(data.user.email);
        } else {
          alert("خطا در دریافت اطلاعات کاربر");
        }
      })
      .catch((err) => {
        console.error(err);
        alert("مشکلی در دریافت اطلاعات وجود دارد");
      });
    alert(data.message);
    setEditMode(false);
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    if (!currentPassword || !newPassword) {
      return alert("لطفاً هر دو فیلد را پر کنید");
    }
    if (currentPassword === newPassword) {
      return alert("رمز عبور جدید نمی‌تواند با رمز قبلی یکسان باشد");
    }

    const res = await fetch("/api/users/change-password", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, currentPassword, newPassword }),
    });

    const data = await res.json();
    alert(data.message);
    setPasswordMode(false);
    localStorage.removeItem("id");
    navigate("/");
  };

  return (
    <div className={style.dashboard_container}>
      
      <Menu/>

      <div className={style.container}>
        <div className={style.user_info_box}>
          <h2>اطلاعات کاربر</h2>
          <p><strong>نام و نام خانوادگی:</strong> {user.fullname}</p>
          <p><strong>شماره دانشجویی:</strong> {user.username}</p>
          <p><strong>ایمیل:</strong> {user.email}</p>
          <p><strong>موجودی فعلی:</strong> {user.credit?.toLocaleString()} تومان</p>
        </div>

        <button onClick={() => setEditMode(!editMode)} className={style.edit_btn}>ویرایش اطلاعات</button>
        <button onClick={() => setPasswordMode(!passwordMode)} className={style.edit_btn}>تغییر رمز عبور</button>

        {editMode && (
          <form onSubmit={handleProfileUpdate} className={style.edit_form}>
            <h3>ویرایش اطلاعات کاربری</h3>
            <label>نام و نام خانوادگی:</label>
            <input
              type="text"
              value={user.fullname}
              onChange={(e) => setEditEmail(e.target.value)}
              placeholder="نام و نام خانوادگی"
              readOnly
            />
            <label>شماره دانشجویی:</label>
            <input
              type="text"
              value={editUsername}
              onChange={(e) => setEditUsername(e.target.value)}
              placeholder="شماره دانشجویی"
              readOnly
            />
            <label>ایمیل:</label>
            <input
              type="email"
              value={editEmail}
              onChange={(e) => setEditEmail(e.target.value)}
              placeholder="ایمیل"
            />
            <button type="submit" className={style.save_btn}>ثبت تغییرات</button>
            <button type="button" onClick={() => setEditMode(false)} className={style.cancel_btn}>انصراف</button>
          </form>
        )}

        {passwordMode && (
          <form onSubmit={handlePasswordChange} className={style.edit_form}>
            <label>رمز عبور فعلی:</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="رمز عبور فعلی"
            />
            <label>رمز عبور جدید:</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="رمز عبور جدید"
            />
            <button type="submit" className={style.save_btn}>ثبت تغییرات</button>
            <button type="button" onClick={() => setPasswordMode(false)} className={style.cancel_btn}>انصراف</button>
          </form>
        )}

        {/* <div className={style.logout_box}> */}
          <button id={style.logout_btn} onClick={handleLogout}>خروج از حساب کاربری</button>
        {/* </div> */}
      </div>
    </div>
  );
}
