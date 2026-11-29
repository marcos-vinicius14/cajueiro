import * as stylex from "@stylexjs/stylex";
import { tokens } from "../styles/tokens.stylex";

interface CajueiroMarkProps {
  size?: number;
}

const styles = stylex.create({
  svg: {
    display: "inline-block",
    flexShrink: 0,
  },
  fruit: {
    fill: tokens.accent,
  },
  nut: {
    fill: tokens.sun,
  },
  leaf: {
    fill: tokens.leaf,
  },
});

/** Minimal geometric cashew mark (fruit, nut, and leaf) using active theme tokens. */
export function CajueiroMark({ size = 24 }: CajueiroMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      {...stylex.props(styles.svg)}
    >
      {/* Cashew leaf */}
      <path
        d="M17.5 3.5C21.8 3.2 25.5 5.4 26.8 8.6C23.4 9.5 19.6 8.3 17.5 5.6V3.5Z"
        {...stylex.props(styles.leaf)}
      />
      {/* Cashew apple (caju) */}
      <path
        d="M16.2 7.5C20.9 7.5 24 11.4 23.3 16.2C22.7 20.1 19.6 22.8 15.8 23C12 23.2 9.1 20.6 8.8 16.8C8.4 11.8 11.6 7.5 16.2 7.5Z"
        {...stylex.props(styles.fruit)}
      />
      {/* Cashew nut (castanha) */}
      <path
        d="M14.2 22.4C14.1 25.4 16.3 28.4 19.6 28.5C21.8 28.6 23.5 27.1 23.4 25.3C23.3 23.9 22 23.3 20.7 23.8C19.6 24.2 18.6 23.7 18.4 22.4H14.2Z"
        {...stylex.props(styles.nut)}
      />
    </svg>
  );
}
