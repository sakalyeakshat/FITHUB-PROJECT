import React, { useState } from "react";
import { Navigate } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import Auth from "../utils/auth";
import { createCardio } from "../utils/API";
import Header from "./Header";
import cardioIcon from "../assets/images/cardio-w.png";

export default function Cardio() {
  const loggedIn = Auth.loggedIn();

  const [cardioForm, setCardioForm] = useState({
    name: "",
    distance: "",
    duration: "",
    calories: "",
    intensity: "moderate",
    location: "",
    notes: "",
    date: "",
  });

  const [startDate, setStartDate] = useState(new Date());
  const [message, setMessage] = useState("");

  const handleCardioChange = (event) => {
    const { name, value } = event.target;
    setCardioForm({ ...cardioForm, [name]: value });
  };

  const handleDateChange = (date) => {
    setStartDate(date);
    handleCardioChange({
      target: { name: "date", value: date },
    });
  };

  const validateForm = (form) => {
    return (
      form.name &&
      form.distance &&
      form.duration &&
      form.calories &&
      form.date
    );
  };

  const handleCardioSubmit = async (event) => {
    event.preventDefault();

    const token = loggedIn ? Auth.getToken() : null;
    if (!token) return false;

    const userId = Auth.getUserId();

    if (validateForm(cardioForm)) {
      try {
        const payload = { ...cardioForm, userId };

        const response = await createCardio(payload, token);

        if (!response.ok) {
          throw new Error("Something went wrong");
        }

        setMessage("Cardio activity added successfully!");
        setTimeout(() => setMessage(""), 3000);

        setCardioForm({
          name: "",
          distance: "",
          duration: "",
          calories: "",
          intensity: "moderate",
          location: "",
          notes: "",
          date: "",
        });
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Pace calculation (minutes per mile)
  const pace =
    cardioForm.distance && cardioForm.duration
      ? (cardioForm.duration / cardioForm.distance).toFixed(2)
      : null;

  if (!loggedIn) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="cardio">
      <Header />

      <div className="d-flex flex-column align-items-center">
        <h2 className="title text-center">Add Cardio Activity</h2>

        <form className="cardio-form d-flex flex-column" onSubmit={handleCardioSubmit}>
          <div className="d-flex justify-content-center">
            <img
              alt="cardio"
              src={cardioIcon}
              className="exercise-form-icon"
            />
          </div>

          <label>Activity Name</label>
          <input
            type="text"
            name="name"
            placeholder="Running"
            value={cardioForm.name}
            onChange={handleCardioChange}
          />

          <label>Distance (miles)</label>
          <input
            type="number"
            name="distance"
            placeholder="0"
            value={cardioForm.distance}
            onChange={handleCardioChange}
          />

          <label>Duration (minutes)</label>
          <input
            type="number"
            name="duration"
            placeholder="0"
            value={cardioForm.duration}
            onChange={handleCardioChange}
          />

          <label>Calories Burned</label>
          <input
            type="number"
            name="calories"
            placeholder="0"
            value={cardioForm.calories}
            onChange={handleCardioChange}
          />

          <label>Intensity</label>
          <select
            name="intensity"
            value={cardioForm.intensity}
            onChange={handleCardioChange}
          >
            <option value="low">Low</option>
            <option value="moderate">Moderate</option>
            <option value="high">High</option>
          </select>

          <label>Location</label>
          <select
            name="location"
            value={cardioForm.location}
            onChange={handleCardioChange}
          >
            <option value="">Select</option>
            <option value="indoor">Indoor</option>
            <option value="outdoor">Outdoor</option>
          </select>

          <label>Date</label>
          <DatePicker
            selected={startDate}
            onChange={handleDateChange}
            placeholderText="mm/dd/yyyy"
          />

          {pace && <p className="pace">Pace: {pace} min/mile</p>}

          <label>Notes</label>
          <textarea
            name="notes"
            placeholder="How was your workout?"
            value={cardioForm.notes}
            onChange={handleCardioChange}
          />

          <button
            className="submit-btn cardio-submit-btn"
            type="submit"
            disabled={!validateForm(cardioForm)}
          >
            Add Cardio
          </button>
        </form>

        {message && <p className="message success">{message}</p>}
      </div>
    </div>
  );
}
