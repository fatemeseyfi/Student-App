import React, { useEffect, useState } from "react";
import style from "./finance.module.css";
import Menu from "../Menu/Menu";
import { useNavigate } from "react-router-dom";


const FinancePage = () => {

  const navigate = useNavigate();
  const [userBalance, setUserBalance] = useState(0);
  const userId = localStorage.getItem("id");
  const [transactions, setTransactions] = useState([]);
  
  
  useEffect(() => {
    if (!userId) return;
    fetchBalance();
    fetchTransactions();
  }, [userId]);

  const fetchBalance = () => {
    fetch(`/api/balance?userId=${userId}`)
      .then((res) => res.json())
      .then((data) => setUserBalance(data.balance))
      .catch(console.error);
  };


  const fetchTransactions = async () => {
    try {
      const res = await fetch(`/get-transactions?userId=${userId}`);
      const data = await res.json();
      setTransactions(data);
    } catch (err) {
      console.error("Error fetching transactions:", err);
    }
  };


  return (
    <div className={style.dashboard_container}>
      <Menu />
      <div className={style.container}>
        <h2>پرداخت‌ها و امور مالی</h2>

        <div className={`${style.balance_box} ${userBalance >= 0 ? style.positive : style.negative}`}>
          <span>وضعیت مالی:</span>
          <strong>
            {userBalance.toLocaleString("fa-IR")} تومان{" "}
            {userBalance >= 0 ? "(بستانکار)" : "(بدهکار)"}
          </strong>
        </div>


        {/* Optional: Add statistics cards */}
        <div className={style.stats_container}>
          <div className={style.stat_card}>
            <h4>کل پرداخت‌ها</h4>
            <div className={`${style.stat_value} ${style.negative}`}>1,400,000 تومان</div>
          </div>
          <div className={style.stat_card}>
            <h4>تعداد تراکنش‌ها</h4>
            <div className={style.stat_value}>{transactions.length}</div>
          </div>
        </div>

        <h3>تراکنش‌ها</h3>
        <table className={style.transaction_table}>
          <thead>
            <tr>
              <th>تاریخ</th>
              <th>مبلغ</th>
              <th>توضیحات</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((txn, idx) => (
              <tr key={idx}>
                <td>{new Date(txn.date).toLocaleDateString("fa-IR")}</td>
                <td className={txn.amount < 0 ? style.debit : style.credit}>
                  {txn.amount.toLocaleString("fa-IR")} تومان
                </td>
                <td>{txn.description}</td>
              </tr>
            ))}
          </tbody>

        </table>

        <button className={style.pay_button} onClick={() => navigate("/payment")}>
         پرداخت
        </button>
      </div>
    </div>
  );
};

export default FinancePage;