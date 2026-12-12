import { css } from "lit";

/* "Restaurant window at night": warm glass, lamp gold, lit status rings.
   Every colour is a CSS variable with a fallback so themes (e.g. a gold
   theme) can override them. */
export const theme = css`
  :host {
    --dop-gold: var(--dine-out-gold, #d6a84e);
    --dop-gold-soft: color-mix(in srgb, var(--dop-gold) 22%, transparent);
    --dop-green: var(--dine-out-open, #63c48f);
    --dop-amber: var(--dine-out-soon, #eba43e);
    --dop-red: var(--dine-out-closed, #e2654f);
    --dop-muted: var(--secondary-text-color, #9a9083);
    --dop-text: var(--primary-text-color, #f3ece1);
    --dop-night: var(--ha-card-background, var(--card-background-color, #1b1612));
    --dop-glass: color-mix(in srgb, var(--dop-night) 72%, transparent);
    --dop-glass-edge: color-mix(in srgb, var(--dop-gold) 28%, transparent);
    --dop-radius-lg: 22px;
    --dop-radius-md: 14px;
    --dop-radius-sm: 9px;
    --dop-serif: "Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif;
    --dop-sans: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, system-ui, sans-serif));
    color: var(--dop-text);
    font-family: var(--dop-sans);
  }
  :host(.dinner) {
    --dop-gold: var(--dine-out-gold, #e6b65a);
    --dop-glass-edge: color-mix(in srgb, var(--dop-gold) 42%, transparent);
  }
  a,
  button {
    font: inherit;
    color: inherit;
  }
  :focus-visible {
    outline: 2px solid var(--dop-gold);
    outline-offset: 2px;
  }
  .btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 14px;
    border-radius: 999px;
    border: 1px solid var(--dop-glass-edge);
    background: color-mix(in srgb, var(--dop-night) 55%, transparent);
    text-decoration: none;
    cursor: pointer;
    font-size: 0.86rem;
    white-space: nowrap;
  }
  .btn.primary {
    background: var(--dop-gold);
    border-color: var(--dop-gold);
    color: #1d150b;
    font-weight: 600;
  }
  .btn:hover {
    border-color: var(--dop-gold);
  }
  img.bi {
    flex: none;
    height: auto;
  }
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
  }
`;
