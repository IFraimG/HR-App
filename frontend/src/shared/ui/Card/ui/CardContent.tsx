import { cn } from "@shared/lib";
import { forwardRef, HTMLAttributes } from "react";

export const CardContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
    ({ className, ...props }, ref) => {
      return <div ref={ref} className={cn('p-6 pt-0', className)} {...props} />;
    }
);
  
CardContent.displayName = 'CardContent';
  
  