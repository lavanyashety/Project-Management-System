import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import Joi from "joi";
import { registerUser, clearError } from "./slices/authSlice";
import { useEffect } from "react";

export default function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const serverError = useSelector((state) => state.auth.error);

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    orgName: ""
  });

  const [errors, setErrors] = useState({});

  // Joi validation schema
  const schema = Joi.object({
    username: Joi.string().min(3).required().label("Username"),
    email: Joi.string().email({ tlds: { allow: false } }).required().label("Email"),
    password: Joi.string().min(8).required().label("Password"),
    orgName: Joi.string().allow("").optional()
  });

  const inputClass =
    "w-full rounded border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500";
  const errorClass = "text-sm text-red-600 mt-1";

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const { error } = schema.validate(formData, { abortEarly: false });

    if (error) {
      const validationErrors = {};
      error.details.forEach((item) => {
        validationErrors[item.path[0]] = item.message;
      });
      setErrors(validationErrors);
    } else {
      dispatch(
        registerUser({
          formData,
          redirect: () => navigate("/login")
        })
      );
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="bg-white shadow-lg rounded-xl p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-6">Create Account</h2>

        {serverError && (
          <p className="text-red-600 text-sm mb-3">{serverError}</p>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">

          {/* Username */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              className={inputClass}
            />
            {errors.username && <p className={errorClass}>{errors.username}</p>}
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={inputClass}
            />
            {errors.email && <p className={errorClass}>{errors.email}</p>}
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className={inputClass}
            />
            {errors.password && <p className={errorClass}>{errors.password}</p>}
          </div>

          {/* Organization */}
          <div className="bg-blue-50 border border-blue-200 p-3 rounded">
            <label className="block text-sm font-semibold text-gray-800 mb-1">
              Organization Name (Optional)
            </label>
            <input
              type="text"
              name="orgName"
              value={formData.orgName}
              onChange={handleChange}
              placeholder="Enter if you want to be Manager"
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            className="bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition"
          >
            Register
          </button>

          <p className="text-center text-sm mt-2">
            Already have an account?{" "}
            <Link to="/login" className="text-indigo-600 font-semibold">
              Login
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
