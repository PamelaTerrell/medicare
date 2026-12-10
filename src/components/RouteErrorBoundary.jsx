import { Component } from "react";

export default class RouteErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <main id="main-content" tabIndex={-1} className="layout-width py-12">
        <h1 className="page-title">This page could not finish loading</h1>
        <p className="mt-4 max-w-2xl leading-7">
          Open the page again, or use the official Medicare number if you need help now.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={() => window.location.reload()} className="action-link action-link--primary">Open this page again</button>
          <a href="tel:+18006334227" className="action-link action-link--secondary">Call 1-800-MEDICARE</a>
        </div>
      </main>
    );
  }
}
