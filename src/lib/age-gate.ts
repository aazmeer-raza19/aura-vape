export const AGE_GATE_VERIFIED_EVENT = "aura-age-verified";

/** Session-only — does not persist; popup shows again on every visit/refresh. */
export function notifyAgeVerified(): void {
  window.dispatchEvent(new CustomEvent(AGE_GATE_VERIFIED_EVENT));
}
