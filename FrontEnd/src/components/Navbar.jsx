import { useNavigate } from "react-router-dom";
import {
  FaMoon,
  FaSun,
  FaSignOutAlt,
} from "react-icons/fa";

function Navbar({ darkMode, setDarkMode }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="flex items-center justify-between mb-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-3xl shadow-sm">

      {/* RIGHT */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
          🎓 نظام إدارة الطلاب
        </h1>

        <p className="text-slate-500 dark:text-slate-400 mt-1">
          إدارة الطلاب والحضور والمدفوعات
        </p>
      </div>

      {/* LEFT */}
      <div className="flex items-center gap-4">

        {/* MODE */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xl hover:scale-105 transition"
        >
          {darkMode ? <FaSun /> : <FaMoon />}
        </button>

        {/* USER */}
        <div className="hidden md:flex items-center gap-3 bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-2xl">

          <img
            src="https://api.dicebear.com/7.x/initials/svg?seed=Admin"
            alt=""
            className="w-10 h-10 rounded-full bg-white"
          />

          <div>
            <h3 className="font-semibold dark:text-white">
              Admin
            </h3>

            <p className="text-sm text-slate-500">
              Teacher
            </p>
          </div>

        </div>

        {/* LOGOUT */}
        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 transition px-5 py-3 rounded-2xl flex items-center gap-2 text-white"
        >
          <FaSignOutAlt />
          خروج
        </button>

      </div>

    </div>
  );
}

export default Navbar;