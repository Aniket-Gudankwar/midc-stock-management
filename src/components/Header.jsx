import { useLocation, useNavigate } from "react-router-dom";

function Header({ title, subtitle }) {
  const navigate = useNavigate();
  const location = useLocation();

  const isDashboard = location.pathname === "/";

  return (
    <>
      <header className="header">
        <div className="header-content">
          <div>
            <h1>{title}</h1>

            {subtitle && (
              <p>{subtitle}</p>
            )}
          </div>
        </div>
      </header>

      {!isDashboard && (
        <div className="header-navigation">
          <button
            className="back-button"
            onClick={() => navigate("/")}
          >
            ← Dashboard
          </button>
        </div>
      )}
    </>
  );
}

export default Header;