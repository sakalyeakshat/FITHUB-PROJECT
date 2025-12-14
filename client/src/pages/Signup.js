import React, { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { createUser } from "../utils/API";
import Auth from "../utils/auth";
import Header from "../components/Header";

export default function Signup() {
  const loggedIn = Auth.loggedIn();

  const [formState, setFormState] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showAlert, setShowAlert] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormState({ ...formState, [name]: value });
  };

  const handleFormSubmit = async (event) => {
    event.preventDefault();

    if (formState.password !== formState.confirmPassword) {
      setShowAlert(true);
      return;
    }

    try {
      const { username, email, password } = formState;
      const response = await createUser({ username, email, password });

      if (!response.ok) {
        throw new Error("Something went wrong!");
      }

      const { token } = await response.json();
      Auth.login(token);
    } catch (err) {
      console.error(err);
      setShowAlert(true);
    }
  };

  if (loggedIn) {
    return <Navigate to="/" />;
  }

  return (
    <div className="signup d-flex flex-column align-items-center justify-content-center text-center">
      <Header />

      <form onSubmit={handleFormSubmit} className="signup-form d-flex flex-column">
        <label>Username</label>
        <input
          className="form-input"
          name="username"
          value={formState.username}
          onChange={handleChange}
          placeholder="Your username"
        />

        <label>Email</label>
        <input
          className="form-input"
          name="email"
          type="email"
          value={formState.email}
          onChange={handleChange}
          placeholder="youremail@gmail.com"
        />

        <label>Password</label>
        <input
          className="form-input"
          name="password"
          type="password"
          value={formState.password}
          onChange={handleChange}
          placeholder="********"
        />

        <label>Confirm Password</label>
        <input
          className="form-input"
          name="confirmPassword"
          type="password"
          value={formState.confirmPassword}
          onChange={handleChange}
          placeholder="********"
        />

        <button
          className="signup-btn mx-auto my-auto"
          disabled={!(
            formState.username &&
            formState.email &&
            formState.password &&
            formState.confirmPassword
          )}
        >
          Sign Up
        </button>

        <p className="link-btn">
          Already have an account? <Link to="/login">Log in</Link>
        </p>

        {showAlert && (
          <div className="err-message">Passwords do not match or signup failed</div>
        )}
      </form>
    </div>
  );
}
