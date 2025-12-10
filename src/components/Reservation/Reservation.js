import React, { useEffect, useState } from "react";
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";


import Menu from "../Menu/Menu";

import style from "./reservation.module.css";

export default function Reservation() {
  const [userCredit, setUserCredit] = useState(0);
  const [foodData, setFoodData] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState("");
  // const [selectedDate, setSelectedDate] = useState("");

  const [selectedDate, setSelectedDate] = useState(null); // شمسی برای UI
  const [gregorianDate, setGregorianDate] = useState(""); // میلادی برای ارسال

  const [selectedFood, setSelectedFood] = useState(null);
  const [reservations, setReservations] = useState([]);
  const userId = localStorage.getItem("id");

  useEffect(() => {
    if (!userId) return;
    fetchCredit();
    fetchFoods();
    fetchReservations();
  }, [userId]);

  useEffect(() => {
    if (selectedDate) {
      fetch(`/api/reserves?userId=${userId}&date=${selectedDate}`)
        .then((res) => res.json())
        .then(setReservations)
        .catch(console.error);
    }
  }, [selectedDate]);

  const fetchCredit = () => {
    fetch(`/api/credit?userId=${userId}`)
      .then((res) => res.json())
      .then((data) => setUserCredit(data.credit))
      .catch(console.error);
  };

  const fetchFoods = () => {
    fetch("/api/foods")
      .then((res) => res.json())
      .then(setFoodData)
      .catch(console.error);
  };

  const fetchReservations = () => {
    fetch(`/api/reserves?userId=${userId}`)
      .then((res) => res.json())
      .then(setReservations)
      .catch(console.error);
  };

  const handleReserve = (e) => {
    e.preventDefault();
    if (!userId || !selectedRestaurant || !selectedDate || !selectedFood) {
      alert("لطفاً همه فیلدها را انتخاب کنید.");
      return;
    }

    const reserveData = {
      userId,
      foodName: selectedFood.name,
      price: selectedFood.price,
      restaurantName: selectedRestaurant,
      // reserveDate: selectedDate,
        reserveDate: gregorianDate, // این میلادیه

    };

    fetch("/api/reserve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(reserveData),
    })
      .then((res) => res.json())
      .then((data) => {
        alert(data.message);
        fetchReservations();
        fetchCredit();
      })
      .catch(console.error);
  };

  const handleDelete = (id) => {
    fetch(`/api/reserves/${id}`, { method: "DELETE" })
      .then((res) => res.json())
      .then((data) => {
        alert(data.message);
        fetchReservations();
        fetchCredit();
      })
      .catch(console.error);
  };

  const filteredFoods = foodData.filter(
    (f) => f.restaurant && f.restaurant.trim() === selectedRestaurant.trim()
  );

  const uniqueRestaurants = [...new Set(foodData.map((f) => f.restaurant))];
    const [value, setValue] = useState(null);


  return (
    <div className={style.dashboard_container}>
      <Menu />

      <div className={style.container}>
        <p className={style.page_title}>رزرو غذا</p>
        <br />
        <div id={style.credit_display}>
          <span id={style.user_credit}>
            موجودی: {userCredit.toLocaleString()} تومان
          </span>
          <button id={style.add_balance_btn} onClick={() => (window.location.href = "/credit")}>افزایش موجودی</button>
        </div>

        <form onSubmit={handleReserve} className={style.form_section}>

          <div className={style.div_split}>
            <div className={style.div_left}>
              <label>رستوران:</label>
              <select
                value={selectedRestaurant}
                onChange={(e) => {
                  setSelectedRestaurant(e.target.value);
                  setSelectedFood(null);
                }}
              >
                <option value="">انتخاب کنید</option>
                {uniqueRestaurants.map((name, idx) => (
                  <option key={idx} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
            <div className={style.div_right}>
              <label>تاریخ:</label>
              {/* <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              /> */}
              <DatePicker
                calendar={persian}
                locale={persian_fa}
                value={selectedDate}
                onChange={(date) => {
                  if (date) {
                    setSelectedDate(date); 
                    setGregorianDate(date.toDate().toISOString().split("T")[0]); 
                  } else {
                    setSelectedDate(null);
                    setGregorianDate("");
                  }
              }}
  style={{ height: "40px", width: "500px", fontSize: "16px" }}
/>



            </div>
          </div>
          


          <label>انتخاب غذا:</label>
          <div id={style.food_list} className={style.food_list}>
            {filteredFoods.map((food, index) => (
              <label key={index} className={style.food_item}>
                <input
                  type="radio"
                  name="food"
                  value={food.name}
                  checked={selectedFood?.name === food.name}
                  onChange={() => setSelectedFood(food)}
                  style={{ display: "none" }}
                />
                <img src={food.image} className={style.food_image} alt={food.name} />
                <p>{food.name}</p>
                <span>{Number(food.price).toLocaleString()} تومان</span>
              </label>
            ))}
          </div>

          <button type="submit" id={style.add_meal_btn}>
            افزودن
          </button>
        </form>

        {reservations.length > 0 && (
          <div className={style.list_section}>
            <table>
              <thead>
                <tr>
                  <th>تاریخ</th>
                  <th>غذا</th>
                  <th>رستوران</th>
                  <th>قیمت</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {reservations.map((r, i) => (
                  <tr key={i}>
                    <td>{new Date(r.reserveDate).toLocaleDateString("fa-IR")}</td>
                    <td>{r.foodName}</td>
                    <td>{r.restaurantName}</td>
                    <td>{Number(r.price).toLocaleString()} تومان</td>
                    <td>
                      <button className={style.delete_btn} onClick={() => handleDelete(r._id)}>حذف</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
