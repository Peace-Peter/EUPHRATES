"use client";

export default function PrintButton() {
  return (
    <button className="btn pri" onClick={() => window.print()}>
      Download as PDF
    </button>
  );
}
