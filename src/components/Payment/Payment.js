import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import Menu from "../Menu/Menu";

import style from "./payment.module.css";

export default function Credit() {
  const [amount, setAmount] = useState("");
  const navigate = useNavigate();

  const userId = localStorage.getItem("id");

  const predefinedAmounts = [500000, 1000000, 2000000];

  const handlePredefinedClick = (val) => {
    setAmount(val);
  };

  const handleIncrease = async () => {
    const parsedAmount = Number(amount);

    if (!userId || !parsedAmount || parsedAmount <= 0) {
      alert("مبلغ معتبر وارد کنید.");
      return;
    }

    try {
      const res = await fetch("/api/balance/increase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, amount: parsedAmount }),
      });

      const data = await res.json();
      alert(data.message);
    } catch (err) {
      console.error("خطا در افزایش اعتبار:", err);
      alert("مشکلی در افزایش اعتبار پیش آمد.");
    }
  };

  return (
    <div className={style.dashboard_container}>

      <Menu/>

      <div className={style.container}>
      <h1>پرداخت</h1>

      <div className={style.amount_options}>
        {predefinedAmounts.map((val) => (
          <button
            key={val}
            className={style.amount_btn}
            onClick={() => handlePredefinedClick(val)}
          >
            {val.toLocaleString()} تومان
          </button>
        ))}
      </div>

      <div className={style.manual_input}>
        <div className={style.left}>
          <input
          type="number"
          placeholder="مبلغ دلخواه (تومان)"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          min="100000"
          step="100000"
          className={style.amount_field}
        />
        </div>
        
        <div className={style.right}>
          <button id={style.add_custom_amount} onClick={handleIncrease}>
          پرداخت
        </button>
        </div>
        
      </div>

      <button className={style.back_btn} onClick={() => navigate("/finance")}>
        بازگشت به صفحه امور مالی
      </button>
      </div>
    </div>
  );
}
