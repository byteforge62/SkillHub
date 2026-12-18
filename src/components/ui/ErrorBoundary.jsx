import { Component } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, RotateCcw } from "lucide-react";

import Button from "./Button";

/**
 * Catches unexpected render errors in a page so the workspace shows a calm
 * recovery panel instead of a blank screen. Pass `resetKey` (for example the
 * pathname) to clear the error when the user navigates somewhere else.
 */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidUpdate(previousProps) {
    if (
      this.state.error &&
      previousProps.resetKey !== this.props.resetKey
    ) {
      this.setState({ error: null });
    }
  }

  render() {
    const { error } = this.state;
    const { children } = this.props;

    if (!error) return children;

    return (
      <div className="mx-auto mt-10 max-w-xl rounded-[16px] border border-line bg-surface p-6 text-center sm:p-8">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-error-soft text-error">
          <AlertCircle size={22} aria-hidden="true" />
        </span>

        <h1 className="mt-4 font-display text-[22px] font-bold tracking-[-0.025em] text-text-primary">
          This page hit an unexpected error
        </h1>

        <p className="mt-2 text-[13.5px] leading-6 text-text-secondary">
          Something went wrong while drawing this screen. Reload the page, or
          go back to the dashboard and try again.
        </p>

        <p className="mt-2 break-words text-[12px] text-text-muted">
          {error?.message || "Unknown error"}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <Button
            size="sm"
            iconLeft={RotateCcw}
            onClick={() => window.location.reload()}
          >
            Reload page
          </Button>
          <Button as={Link} to="/dashboard" size="sm" variant="secondary">
            Back to dashboard
          </Button>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
