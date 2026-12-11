export default function NotFound() {
  return (
    <div className="error-container">
      <h2>404 - Page Not Found</h2>
      <p>Sorry, the page you are looking for does not exist.</p>
      <a href="/jobs">Browse Jobs</a>
    </div>
  );
}