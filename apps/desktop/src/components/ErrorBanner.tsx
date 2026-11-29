import * as stylex from "@stylexjs/stylex";
import { AlertCircle, RotateCw, X } from "lucide-react";
import { tokens } from "../styles/tokens.stylex";

interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
  onDismiss: () => void;
}

const styles = stylex.create({
  banner: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens.space3,
    paddingBlock: tokens.space2,
    paddingInline: tokens.space4,
    backgroundColor: tokens.bgError,
    color: tokens.textError,
    borderBottomWidth: "1px",
    borderBottomStyle: "solid",
    borderBottomColor: tokens.borderSubtle,
    fontSize: "13px",
    lineHeight: 1.4,
  },
  messageGroup: {
    display: "flex",
    alignItems: "center",
    gap: tokens.space2,
    minWidth: 0,
    flex: 1,
  },
  icon: {
    flexShrink: 0,
  },
  message: {
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  actions: {
    display: "flex",
    alignItems: "center",
    gap: tokens.space2,
    flexShrink: 0,
  },
  retryButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: tokens.space1,
    paddingBlock: "4px",
    paddingInline: tokens.space2,
    borderRadius: tokens.radiusSm,
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: tokens.textError,
    backgroundColor: {
      default: "transparent",
      ":hover": tokens.bgHover,
    },
    color: tokens.textError,
    fontSize: "12px",
    fontWeight: 600,
    cursor: "pointer",
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineWidth: "2px",
    outlineColor: tokens.focusRing,
    outlineOffset: "2px",
  },
  dismissButton: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: "24px",
    height: "24px",
    borderRadius: tokens.radiusSm,
    borderWidth: 0,
    backgroundColor: {
      default: "transparent",
      ":hover": tokens.bgHover,
    },
    color: tokens.textError,
    cursor: "pointer",
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineWidth: "2px",
    outlineColor: tokens.focusRing,
    outlineOffset: "2px",
  },
});

export function ErrorBanner({ message, onRetry, onDismiss }: ErrorBannerProps) {
  return (
    <div role="alert" {...stylex.props(styles.banner)}>
      <div {...stylex.props(styles.messageGroup)}>
        <AlertCircle
          size={15}
          aria-hidden="true"
          {...stylex.props(styles.icon)}
        />
        <span {...stylex.props(styles.message)}>{message}</span>
      </div>
      <div {...stylex.props(styles.actions)}>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            {...stylex.props(styles.retryButton)}
          >
            <RotateCw size={12} aria-hidden="true" />
            Retry
          </button>
        )}
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss error"
          {...stylex.props(styles.dismissButton)}
        >
          <X size={14} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
