import { HTMLAttributes } from 'react';
import { cn } from '@shared/lib/utils';

export interface SparklineProps extends HTMLAttributes<HTMLDivElement> {
  data: number[]; // Array of data points (normalized 0-100)
  width?: number;
  height?: number;
}

export const Sparkline = ({
  data,
  width = 80,
  height = 30,
  className,
  ...props
}: SparklineProps) => {
  if (!data || data.length === 0) {
    return null;
  }

  // Normalize data to fit in the SVG viewBox
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;

  const points = data.map((value, index) => {
    const x = data.length > 1 ? (index / (data.length - 1)) * width : width / 2;
    const normalizedValue = range > 0 ? (value - min) / range : 0.5;
    const y = height - normalizedValue * height;
    return `${x},${y}`;
  });

  const pathData = points.length > 1 ? `M ${points.join(' L ')}` : `M ${points[0]} L ${points[0]}`;

  return (
    <div className={cn('inline-flex items-center', className)} {...props}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="stroke-blue-500 fill-none stroke-2">
        <path d={pathData} />
      </svg>
    </div>
  );
};

