import React from "react";
import { useLanguage } from "../i18n.jsx";

function ErrorFallback({ error }) {
  const { t, errorMessage } = useLanguage();
  return <main className="app-shell"><section className="panel"><div className="panel-header"><h2>{t("UI yüklenemedi")}</h2></div><p className="error-text">{errorMessage(error)}</p></section></main>;
}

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
      return <ErrorFallback error={this.state.error} />;
    }

    return this.props.children;
  }
}
