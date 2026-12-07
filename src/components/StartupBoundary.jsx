import React from "react";

export default class StartupBoundary extends React.Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error("Inspire could not render:", error);
  }

  render() {
    if (this.state.failed) {
      return (
        <main className="wrap section" role="alert">
          <h1>Inspire Educational Institutions</h1>
          <p>We couldn’t load this page. Please reload and try again.</p>
          <button
            className="button orange"
            onClick={() => window.location.reload()}
          >
            Reload page
          </button>
          <p>
            <a href="tel:+919912342261">Call Inspire: +91 99123 42261</a>
          </p>
        </main>
      );
    }
    return this.props.children;
  }
}
