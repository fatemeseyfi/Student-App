import React, { useEffect, useState } from "react";

import Menu from "../Menu/Menu";

import style from "./courses.module.css";

const CourseListPage = () => {
const [semester, setSemester] = useState("1403-1404 (2)");
  const [courses, setCourses] = useState([]);
  const [summary, setSummary] = useState({
    takenUnits: 18,
    maxUnits: 20,
    semesterAvg: 17.5,
    totalAvg: 16.8,
  });

  const handleSemesterChange = async (e) => {
    const selectedSemester = e.target.value;
    setSemester(selectedSemester);

    const userId = localStorage.getItem("id");
    if (!userId) {
      alert("لطفاً ابتدا وارد شوید");
      return;
    }

    try {
      const response = await fetch("/get-courses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ userId, semester: selectedSemester }),
      });

      const result = await response.json();

      if (!response.ok) {
        alert(result.message || "خطا در دریافت دروس");
        return;
      }

      setCourses(result.courses || []);
    } catch (error) {
      console.error("Error fetching courses:", error);
      alert("مشکلی در دریافت اطلاعات پیش آمد.");
    }
  };

  useEffect(() => {
    handleSemesterChange({ target: { value: semester } });
  }, []);

  return (
    <div className={style.dashboard_container}>
      <Menu/>

      <div className={style.container}>
        <h1 className={style.page_title}>دروس نیمسال</h1>

        <div className={style.semester_select_section}>
          <label htmlFor="semester-select">انتخاب نیمسال:</label>
          <select id="semester-select" value={semester} onChange={handleSemesterChange}>
            <option value="True">1403-1404 (2)</option>
            <option value="1403-1404 (1)">1403-1404 (1)</option>
            <option value="1402-1403 (2)">1402-1403 (2)</option>
            <option value="1402-1403 (1)">1402-1403 (1)</option>
          </select>
        </div>

        <h2 className={style.page_title}>لیست دروس نیمسال انتخاب شده</h2>

        <div className={style.courses_table_section}>
          <table>
            <thead>
              <tr>
                <th>ردیف</th>
                <th>کد درس</th>
                <th>نام درس</th>
                <th>تعداد واحد</th>
                <th>کد گروه</th>
                <th>نام استاد</th>
                <th>تاریخ امتحان</th>
                <th>ساعت امتحان</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course, index) => (
                <tr key={index}>
                  <td>{index + 1}</td>
                  <td>{course.code}</td>
                  <td>{course.name}</td>
                  <td>{course.units}</td>
                  <td>{course.groupCode}</td>
                  <td>{course.teacher}</td>
                  <td>{course.examDate}</td>
                  <td>{course.examTime}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={style.summary_table}>
          <div className={style.summary_item}>تعداد واحد اخذ شده: {summary.takenUnits}</div>
          <div className={style.summary_item}>تعداد واحد مجاز نیمسال: {summary.maxUnits}</div>
          <div className={style.summary_item}>معدل نیمسال: {summary.semesterAvg}</div>
          <div className={style.summary_item}>معدل کل: {summary.totalAvg}</div>
        </div>
      </div>
    </div>
  );
};

export default CourseListPage;
