import "./Hero.css";

function Hero() {
  return (
    <section className="hero-section">
      <div className="hero-content">
        <span className="hero-tag">YOUR CAREER STARTS HERE</span>

        <h1>
          Find Your <span>Dream Job</span>
          <br />
          Build Your Future
        </h1>

        <p>
          Discover thousands of job opportunities from top companies.
          Take the next step towards a career you love.
        </p>

        <form action="/jobs" method="GET" className="hero-search">
          <input
            type="text"
            name="q"
            placeholder="Job title or keyword"
          />

          <input
            type="text"
            name="location"
            placeholder="Location"
          />

          <button type="submit">Search Jobs</button>
        </form>

        <div className="hero-note">
          Popular searches: Developer, Designer, Marketing, Data Analyst
        </div>
      </div>
    </section>
  );
}

export default Hero;