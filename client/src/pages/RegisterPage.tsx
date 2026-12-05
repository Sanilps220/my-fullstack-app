import React, { useState } from "react";
import Image from "../assets/image.png";
import Logo from "../assets/logo.svg";
import GoogleSvg from "../assets/icons8-google.svg";
import { FaEye } from "react-icons/fa6";
import { FaEyeSlash } from "react-icons/fa6";
import { RegisterPayload, UserRole } from "../../../shared/types";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";


const RegisterPage = () => {
  const [searchParams] = useSearchParams();
  const userRole = searchParams.get("role") as UserRole;

  const [showPassword, setShowPassword] = useState(false);
  const roles = ['Manager', 'User'];
  const [form, setForm] = useState<RegisterPayload>({ email: '', password: '', name: '', role: userRole || 'user' });
    const { register,loading } = useAuth();


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await register(form);
  };

  return (
    <div className="login-main">
      <div className="login-left">
        <img src={Image} alt="" />
      </div>
      <div className="login-right">
        <div className="login-right-container">
          <div className="login-logo">
            <img src={Logo} alt="" />
          </div>
          <div className="login-center">
            <h2>Create an account</h2>
            <p>Please enter your details</p>
            <form onSubmit={handleSubmit}>
              <input type="name" placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              {/* <input
                type="text"
                list="role-options"
                placeholder="Role"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}
              /> */}
              <datalist id="role-options">
                {roles.map((item) => (
                  <option key={item} value={item.toLocaleLowerCase()} />
                ))}
              </datalist>
              <div className="pass-input-div">
                <input type={showPassword ? "text" : "password"} placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
                <button
                  type="button"
                  className="password-toggle"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <FaEyeSlash aria-hidden="true" /> : <FaEye aria-hidden="true" />}
                </button>

              </div>

              <div className="login-center-options">

              </div>
              <div className="login-center-buttons">
                <button type="submit">{loading ? 'Signing up...' : 'Sign Up'}</button>
                <button type="button">
                  <img src={GoogleSvg} alt="" />
                  Sign Up with Google
                </button>
              </div>
            </form>
          </div>

          <p className="login-bottom-p">
            Back to Login? <a href="/login">Sign In</a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
