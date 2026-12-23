import type { CSSProperties } from "react";

export const rupees = (value: number) => `₹${value.toLocaleString("en-IN")}`;

export const cardStyle: CSSProperties = { border: "1px solid #ddd", borderRadius: 10, padding: 16 };

export const formStyle: CSSProperties = { display: "grid", gap: 8, maxWidth: 320 };
