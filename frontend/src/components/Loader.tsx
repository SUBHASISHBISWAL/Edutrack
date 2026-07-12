import React from "react";

interface SpinnerProps {
  message?: string;
}

export const Spinner: React.FC<SpinnerProps> = ({ message = "Loading data..." }) => {
  return (
    <div className="loader-container">
      <div className="spinner"></div>
      <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", fontWeight: 500 }}>
        {message}
      </p>
    </div>
  );
};

interface SkeletonGridProps {
  count?: number;
}

export const SkeletonGrid: React.FC<SkeletonGridProps> = ({ count = 6 }) => {
  const items: number[] = Array.from({ length: count }, (_, i: number): number => i);

  return (
    <div className="skeleton-grid">
      {items.map((key: number) => (
        <div key={key} className="skeleton-card">
          <div className="skeleton-circle" />
          <div className="skeleton-line" />
          <div className="skeleton-line skeleton-line-short" />
        </div>
      ))}
    </div>
  );
};
