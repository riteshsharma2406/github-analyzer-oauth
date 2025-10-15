import React from "react";
import "./App.css";
import { useEffect } from "react";
import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [repos, setRepos] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get("http://localhost:5000/auth/userdata");
        setUser(res.data.user);
        setRepos(res.data.repos);
      } catch (err) {
        console.log(err);
      }
    };
    fetchData();
  }, []);

  const handleLogout = async () => {
    try {
      await axios.get("http://localhost:5000/auth/logout", {
        withCredentials: true,
      });
      setUser(null);
      setRepos([]);
      //navigate to home
      navigate("/");
    } catch (err) {
      console.error("Logout error", err);
    }
  };

  const getLanguageColor = (language) => {
    const colors = {
      JavaScript: "#f1e05a",
      TypeScript: "#3178c6",
      Python: "#3572A5",
      Java: "#b07219",
      HTML: "#e34c26",
      CSS: "#563d7c",
      C: "#555555",
      "C++": "#f34b7d",
      Go: "#00ADD8",
      Shell: "#89e051",
    };
    return colors[language] || "#9e9e9e"; // default gray if unknown
  };

  // 🔢 Calculate language distribution
  const languageCount = repos.reduce((acc, repo) => {
    if (repo.language) {
      acc[repo.language] = (acc[repo.language] || 0) + 1;
    }
    return acc;
  }, {});

  const chartData = Object.entries(languageCount).map(([language, count]) => ({
    name: language,
    value: count,
  }));

  if (!user) return <p className="loading">Loading</p>;
  const filteredRepos = repos.filter((repo) =>
    repo.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="dashboardContainer">
      <div className="dashboardHeader">
        <h1 className="dashboardUser">welcome {user.login}</h1>
        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>
      <div className="avatar-div">
        <img className="avatar" src={user.avatar_url} alt="avatar" />
        <div className="chart" style={{ marginTop: "2rem" }}>
          <h3>Repository Distribution by Language</h3>
          <PieChart width={400} height={300}>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={100}
              fill="#8884d8"
              label
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={getLanguageColor(entry.name)}
                />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </div>
      </div>

      <div className="repository-div">
        <div className="repository-header">
          <h2 className="repository-title">Your Repository</h2>
          <input
            className="search-repo"
            type="text"
            placeholder="Search repositories"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <ul className="repository-list">
          {filteredRepos.map((repo) => (
            <li className="repository-card" key={repo.id}>
              <a
                className="repository-name"
                href={repo.html_url}
                target="_blank"
              >
                {repo.name}
              </a>
              <div className="repository-stats">
                ⭐ {repo.stargazers_count} | 🍴 {repo.forks_count} | ⚠️{" "}
                {repo.open_issues_count}
              </div>
              {repo.language && (
                <p
                  className="language-tag"
                  style={{
                    color: "#555",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <span
                    style={{
                      width: "12px",
                      height: "12px",
                      borderRadius: "50%",
                      backgroundColor: getLanguageColor(repo.language),
                      display: "inline-block",
                    }}
                  ></span>
                  {repo.language}
                </p>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Dashboard;
