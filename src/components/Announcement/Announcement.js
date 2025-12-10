// AnnouncementsPage.jsx
import React from "react";
import style from "./announcement.module.css"; // استایل جداگانه
import Menu from "../Menu/Menu";


const announcementsData = [
  {
    title: "انتخاب واحد ترم پاییز",
    date: "۱۴۰۴/۰۷/۰۱",
    text: "انتخاب واحد ترم پاییز از تاریخ ۱۰ مهر آغاز می‌شود. 10 مهر سایت برای انتخاب واحد برای دانشجویان ورودی 1400، 11 مهر برای ورودی 1401 و 12 مهر برای دانشجویان ورودی 1402 در دسترس خواهد بود."
  },
  {
    title: "تعطیلی موقت دانشگاه",
    date: "۱۴۰۴/۰۷/۱۰",
    text: "دانشگاه در تاریخ ۱۵ مهر به دلیل برگزاری همایش علمی کشوری تعطیل خواهد بود. از دانشجویان درخواست می‌شود برنامه‌ریزی درسی خود را هماهنگ کنند."
  },
  {
    title: "برگزاری کارگاه آموزشی",
    date: "۱۴۰۴/۰۷/۱۲",
    text: "همایش React روز ۲۰ مهر در سالن همایش برگزار می‌شود. حضور برای دانشجویان رشته مهندسی کامپیوتر توصیه می‌گردد."
  },
  {
    title: "تحویل خوابگاه‌ها",
    date: "۱۴۰۴/۰۷/۲۲",
    text: "دانشجویان می‌توانند از تاریخ ۲۵ مهر با مراجعه به اداره امور خوابگاه‌ها نسبت به تحویل اتاق‌های خود اقدام نمایند. همراه داشتن کارت دانشجویی الزامی است."
  },
  {
    title: "الزام تغییر رمز عبور",
    date: "۱۴۰۴/۰۷/۲۰",
    text: "به منظور افزایش امنیت حساب کاربری، تمامی دانشجویان موظف‌اند تا پایان مهرماه رمز عبور خود را تغییر دهند."
  }
];


const AnnouncementsPage = () => {
  return (
    <div className={style.dashboard_container}>
    <Menu />
    <div className={style.container}>
    <h2>اطلاعیه ها</h2>
    {/* <div className={style.announcements_age}> */}
      <div className={style.announcements_container}>
        {announcementsData.map((item, index) => (
          <div className={style.announcement_box} key={index}>
            <div className={style.announcement_title}>{item.title}</div>
            <div className={style.announcement_date}>{item.date}</div>
            <div className={style.announcement_text}>{item.text}</div>
          </div>
        ))}
      </div>
    </div>
    </div>
  );
};

export default AnnouncementsPage;
