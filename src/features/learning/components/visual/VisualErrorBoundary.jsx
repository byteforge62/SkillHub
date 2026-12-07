import { Component } from "react";
import { AlertCircle } from "lucide-react";

/**
 * Class boundary scoped to the visual module. A malformed `visualScene` from an
 * old database row must never take down the lesson text, quiz or studio form.
 */
class VisualErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    if (this.props.fallback) return this.props.fallback;

    return (
      <div
        className="flex items-start gap-2 rounded-[12px] border border-warning/30 bg-warning-soft px-4 py-3 text-[12.5px] leading-5 text-warning"
        role="status"
      >
        <AlertCircle size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
        This interactive visual could not be displayed. The rest of the lesson is
        unaffected.
      </div>
    );
  }
}

export default VisualErrorBoundary;
