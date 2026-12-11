
"use client";

export default function Error({ error, reset }) {
  return (
    <div className="error-container">
      <h2>Something went wrong!</h2>

      <p>
        {error?.message || "An unexpected error occurred."}
      </p>

      <button onClick={reset}>
        Try Again
      </button>
    </div>
  );
}
