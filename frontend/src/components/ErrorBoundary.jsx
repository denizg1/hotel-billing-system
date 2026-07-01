import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <main className="app-shell">
          <section className="panel">
            <div className="panel-header">
              <h2>UI yüklenemedi</h2>
            </div>
            <p className="error-text">{this.state.error.message}</p>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}
