import { NavLink } from "react-router-dom";

import {
  FaHome,
  FaUsers,
  FaMoneyBillWave,
  FaClipboardCheck,
  FaLayerGroup,
  FaUserGraduate,
} from "react-icons/fa";

function Sidebar() {
  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-2xl transition ${
      isActive
        ? "bg-blue-600 text-white"
        : "text-slate-400 hover:bg-slate-800 hover:text-white"
    }`;

  return (
    <div className="fixed right-0 top-0 w-72 h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 p-6">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-slate-800 dark:text-white">
          Teacher System
        </h1>

        <p className="text-slate-500 mt-2">
          لوحة التحكم
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <NavLink to="/" className={linkClass}>
          <FaHome />
          الرئيسية
        </NavLink>

        <NavLink to="/students" className={linkClass}>
          <FaUsers />
          الطلاب
        </NavLink>

        <NavLink to="/student-profile" className={linkClass}>
          <FaUserGraduate />
          ملف الطالب
        </NavLink>

        <NavLink to="/attendance" className={linkClass}>
          <FaClipboardCheck />
          الحضور
        </NavLink>

        <NavLink to="/payments" className={linkClass}>
          <FaMoneyBillWave />
          المدفوعات
        </NavLink>

        <NavLink to="/group" className={linkClass}>
          <FaLayerGroup />
          المجموعات
        </NavLink>
      </div>
    </div>
  );
}

export default Sidebar;