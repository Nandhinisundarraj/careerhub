
import { Link } from "react-router-dom";
import { ShieldAlert, ArrowLeft } from "lucide-react";

function Forbidden() {
  return (
    <div className="forbidden-page">
      <div className="forbidden-card">
        <div className="forbidden-icon">
          <ShieldAlert size={42} />
        </div>

        <h1>403</h1>

        <h2>Access Forbidden</h2>

        <p>
          Sorry! You don't have permission to access this page.
          Please contact the administrator if you think this is a mistake.
        </p>

        <Link to="/login" className="forbidden-button">
          <ArrowLeft size={18} />
          Back to Login
        </Link>
      </div>
    </div>
  );
}

export default Forbidden;
