// import logo from './logo.svg';
// import './App.css';

// function App() {
//   return (
//     <div className="App">
//       <header className="App-header">
//         <img src={logo} className="App-logo" alt="logo" />
//         <p>
//           Edit <code>src/App.js</code> and save to reload.
//         </p>
//         <a
//           className="App-link"
//           href="https://reactjs.org"
//           target="_blank"
//           rel="noopener noreferrer"
//         >
//           Learn React
//         </a>
//       </header>
//     </div>
//   );
// }

// export default App;
import { Route, Routes } from "react-router-dom";

import Login from "./components/Login/Login";
import Signup from "./components/Signup/Signup";
import UserPanel from "./components/UserPanel/UserPanel";
import Reservation from "./components/Reservation/Reservation"
import Credit from "./components/Credit/Credit";
import Requests from "./components/Requests/Requests"
import Courses from "./components/Courses/Courses"
import Finance from "./components/Finance/Finance";
import Payment from "./components/Payment/Payment"
import Announcement from "./components/Announcement/Announcement"

export default function App() {
	return (
		<div>
			<Routes>
				<Route path="/" element={<Login />} />
				<Route path="/signup" element={<Signup/>}/>
				<Route path="/user-panel" element={<UserPanel/>}/>
				<Route path="/reservation" element={<Reservation/>}/>
				<Route path="/credit" element={<Credit/>}/>
				<Route path="/requests" element={<Requests/>}/>
				<Route path="/courses" element={<Courses/>}/>
				<Route path="/finance" element={<Finance/>}/>
				<Route path="/payment" element={<Payment/>}/>
				<Route path="/announcement" element={<Announcement/>}/>

      </Routes>
		</div>
	);
}
