import React, { useEffect, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import Auth from "../utils/auth";
import { getMe } from "../utils/API";
import { formatDate } from "../utils/dateFormat";
import Header from "../components/Header";
import cardioIcon from "../assets/images/cardio.png";
import resistanceIcon from "../assets/images/resistance.png";

export default function History() {
  const isAuthenticated = Auth.loggedIn();

  const [activities, setActivities] = useState([]);
  const [visibleCount, setVisibleCount] = useState(6);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const token = isAuthenticated ? Auth.getToken() : null;
        if (!token) return;

        const res = await getMe(token);
        if (!res.ok) throw new Error("Failed to fetch user data");

        const data = await res.json();

        const cardioList = data.cardio || [];
        const resistanceList = data.resistance || [];

        const combined = [...cardioList, ...resistanceList]
          .sort((a, b) => new Date(b.date) - new Date(a.date))
          .map(item => ({
            ...item,
            date: formatDate(item.date),
          }));

        setActivities(combined);
      } catch (err) {
        console.error(err);
      }
    };

    fetchHistory();
  }, [isAuthenticated]);

  const loadMore = () => {
    setVisibleCount(prev => prev + 6);
  };

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  let lastRenderedDate = "";

  return (
    <div className="history">
      <Header />

      <div className="d-flex flex-column align-items-center">
        <h2 className="title">History</h2>

        {activities.length > 0 ? (
          <div className="history-data">
            {activities.slice(0, visibleCount).map(activity => {
              const showDate = activity.date !== lastRenderedDate;
              if (showDate) lastRenderedDate = activity.date;

              const isCardio = activity.type === "cardio";

              return (
                <div className="history-div d-flex" key={activity._id}>
                  <div className="date d-flex align-items-center">
                    {showDate ? activity.date : ""}
                  </div>

                  <Link
                    to={`/history/${activity.type}/${activity._id}`}
                    className="text-decoration-none"
                  >
                    <div
                      className={`history-card d-flex ${
                        isCardio ? "cardio-title" : "resistance-title"
                      }`}
                    >
                      <div className="d-flex align-items-center">
                        <img
                          src={isCardio ? cardioIcon : resistanceIcon}
                          alt={activity.type}
                          className="history-icon"
                        />
                      </div>

                      <div>
                        <p className="history-name">{activity.name}</p>
                        <p className="history-index">
                          {isCardio
                            ? `${activity.distance} miles`
                            : `${activity.weight} pounds`}
                        </p>
                      </div>
                    </div>
                  </Link>
                </div>
              );
            })}

            {activities.length > visibleCount && (
              <div className="d-flex justify-content-center">
                <button className="show-btn" onClick={loadMore}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#000"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                  Show More
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center">
            <h3 className="history-text">No exercise data yet...</h3>
            <Link to="/exercise">
              <button className="home-btn">Add Exercise</button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
