import React, { useEffect, useState } from "react";

import style from "./requests.module.css"

import Menu from "../Menu/Menu";

const RequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  const userId = localStorage.getItem("id");

  const fetchRequests = async () => {
    if (!userId) {
      alert("لطفاً ابتدا وارد شوید.");
      return;
    }

    try {
      const res = await fetch(`/get-requests?userId=${userId}`);
      const data = await res.json();

      setRequests(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error loading requests:", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) {
      alert("لطفاً عنوان و متن درخواست را وارد کنید.");
      return;
    }

    try {
      const formData = new URLSearchParams();
      formData.append("userId", userId);
      formData.append("title", title);
      formData.append("body", body);

      const res = await fetch("/submit-request", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData.toString(),
      });

      const result = await res.json();
      if (res.ok) {
        alert("درخواست با موفقیت ثبت شد!");
        setShowForm(false);
        setTitle("");
        setBody("");
        fetchRequests(); // بروز رسانی لیست
      } else {
        alert("خطا در ثبت درخواست: " + result.message);
      }
    } catch (err) {
      console.error("Error submitting request:", err);
      alert("مشکلی در ارتباط با سرور پیش آمد.");
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  return (

    <div className={style.dashboard_container}>
      <Menu/>
      <div className={style.container}>
    <div className={style.user_info_box}>
      <h2>درخواست های ثبت شده</h2>

      <table className={style.requests_table}>
        <thead>
          <tr>
            <th>شماره</th>
            <th>عنوان درخواست</th>
            <th>تاریخ ثبت</th>
            <th>وضعیت</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {requests.length === 0 ? (
            <tr>
              <td colSpan="5" style={{ textAlign: "center" }}>
                درخواستی یافت نشد
              </td>
            </tr>
          ) : (
            requests.map((req, index) => {
              const date = new Date(req.createdAt || req.date || Date.now());
              const formattedDate = date.toLocaleDateString("fa-IR");

              return (
                <tr key={req._id || index}>
                  <td>{index + 1}</td>
                  <td>{req.title}</td>
                  <td>{formattedDate}</td>
                  <td>{req.status || "در حال بررسی"}</td>
                  <td>
                    <button className={style.edit_btn}>مشاهده</button>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>

      <button
        className={style.edit_btn}
        style={{ maxWidth: "fit-content", marginTop: "2rem" }}
        onClick={() => setShowForm(true)}
      >
        درخواست جدید
      </button>

      {showForm && (
        <form className={style.edit_form} onSubmit={handleSubmit}>
          <label htmlFor="request-title">عنوان درخواست:</label>
          <input
            id="request-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="مثال: درخواست مدرک"
            required
          />

          <label htmlFor="request-body">متن درخواست:</label>
          <textarea
            id="request-body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows="5"
            placeholder="متن درخواست را وارد کنید..."
            required
          />

          <div className={style.form_buttons}>
            <button type="submit" className={style.save_btn}>
              ثبت درخواست
            </button>
            <button
              type="button"
              className={style.cancel_btn}
              onClick={() => {
                setShowForm(false);
                setTitle("");
                setBody("");
              }}
            >
              انصراف
            </button>
          </div>
        </form>
      )}
    </div>
      </div>
    </div>
  );
};

export default RequestsPage;
