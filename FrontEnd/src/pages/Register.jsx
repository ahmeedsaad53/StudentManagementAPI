import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import Swal from "sweetalert2";
import api from "../services/api";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    userName: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      await api.post("/Account/register", formData);

      Swal.fire({
        icon: "success",
        title: "Account Created",
        text: "You can login now",
        timer: 1500,
        showConfirmButton: false,
      });

      navigate("/login");
    } catch (error) {
      console.log(error);

      Swal.fire({
        icon: "error",
        title: "Registration Failed",
        text: "Please check your data",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">

      {/* LEFT SIDE */}
      <div className="hidden lg:flex w-1/2 bg-purple-600 items-center justify-center relative overflow-hidden">

        <motion.div
          animate={{
            y: [0, -20, 0],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
          }}
          className="z-10"
        >
          <img
            src="https://cdn-icons-png.flaticon.com/512/4140/4140048.png"
            alt="register"
            className="w-96"
          />
        </motion.div>

        <div className="absolute w-72 h-72 bg-purple-400 rounded-full top-10 left-10 opacity-30"></div>

        <div className="absolute w-96 h-96 bg-pink-300 rounded-full bottom-0 right-0 opacity-20"></div>
      </div>

      {/* RIGHT SIDE */}
      <div className="flex-1 bg-slate-950 flex items-center justify-center p-6">

        <motion.form
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          onSubmit={handleRegister}
          className="w-full max-w-md bg-slate-900 p-8 rounded-3xl shadow-2xl border border-slate-800"
        >
          <h1 className="text-4xl font-bold mb-2 text-white">
            Create Account 🚀
          </h1>

          <p className="text-slate-400 mb-8">
            Register to start managing students
          </p>

          {/* USERNAME */}
          <div className="mb-4">
            <label className="block mb-2 text-slate-300">
              Username
            </label>

            <input
              type="text"
              name="userName"
              value={formData.userName}
              onChange={handleChange}
              className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 outline-none focus:border-purple-500"
              placeholder="Enter username"
            />
          </div>

          {/* EMAIL */}
          <div className="mb-4">
            <label className="block mb-2 text-slate-300">
              Email
            </label>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 outline-none focus:border-purple-500"
              placeholder="Enter email"
            />
          </div>

          {/* PASSWORD */}
          <div className="mb-6">
            <label className="block mb-2 text-slate-300">
              Password
            </label>

            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 outline-none focus:border-purple-500"
              placeholder="Enter password"
            />
          </div>

          {/* BUTTON */}
          <button
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-700 transition p-3 rounded-xl font-bold"
          >
            {loading ? "Loading..." : "Register"}
          </button>

          {/* LOGIN LINK */}
          <p className="mt-6 text-center text-slate-400">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-purple-400 hover:underline"
            >
              Login
            </Link>
          </p>

        </motion.form>

      </div>
    </div>
  );
}

export default Register;