// resources/js/pages/wallets/Records/components/UI/Slider
import * as React from "react"
import { cn } from "@/lib/utils"

interface SliderProps {
  min?: number;
  max?: number;
  step?: number;
  value?: number[];
  onValueChange?: (value: number[]) => void;
  onValueCommit?: (value: number[]) => void;
  className?: string;
}

const Slider = React.forwardRef<HTMLDivElement, SliderProps>(
  ({ className, min = 0, max = 100, step = 1, value = [0, 100], onValueChange, onValueCommit }, ref) => {
    const [localValue, setLocalValue] = React.useState<number[]>(value);
    const [isDragging, setIsDragging] = React.useState<number | null>(null);

    React.useEffect(() => {
      setLocalValue(value);
    }, [value]);

    const handleMouseDown = (index: number) => (e: React.MouseEvent) => {
      e.preventDefault();
      setIsDragging(index);
    };

    const handleMouseUp = () => {
      if (isDragging !== null) {
        setIsDragging(null);
        if (onValueCommit) {
          onValueCommit(localValue);
        }
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging !== null) {
        const slider = document.getElementById('slider-track');
        if (!slider) return;

        const rect = slider.getBoundingClientRect();
        const percent = Math.min(Math.max(0, (e.clientX - rect.left) / rect.width), 1);
        const newValue = Math.round((percent * (max - min) + min) / step) * step;

        const newValues = [...localValue];
        newValues[isDragging] = newValue;

        // Prevent thumbs from crossing
        if (isDragging === 0 && newValue <= localValue[1]) {
          newValues[0] = newValue;
        } else if (isDragging === 1 && newValue >= localValue[0]) {
          newValues[1] = newValue;
        }

        setLocalValue(newValues);
        if (onValueChange) {
          onValueChange(newValues);
        }
      }
    };

    React.useEffect(() => {
      if (isDragging !== null) {
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
        return () => {
          document.removeEventListener('mousemove', handleMouseMove);
          document.removeEventListener('mouseup', handleMouseUp);
        };
      }
    }, [isDragging, localValue]);

    const getPercentage = (val: number) => {
      return ((val - min) / (max - min)) * 100;
    };

    return (
      <div ref={ref} className={cn("relative flex w-full touch-none select-none items-center", className)}>
        <div
          id="slider-track"
          className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700 cursor-pointer"
        >
          <div
            className="absolute h-full bg-gradient-to-r from-green-500 to-emerald-500"
            style={{
              left: `${getPercentage(localValue[0])}%`,
              right: `${100 - getPercentage(localValue[1])}%`,
            }}
          />
        </div>
        {localValue.map((val, index) => (
          <div
            key={index}
            className="absolute block h-4 w-4 rounded-full border-2 border-green-500 bg-white shadow-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 dark:border-green-400 dark:bg-gray-950 dark:ring-offset-gray-950 dark:focus-visible:ring-green-400 hover:scale-110 active:scale-125 cursor-grab active:cursor-grabbing"
            style={{
              left: `calc(${getPercentage(val)}% - 8px)`,
            }}
            onMouseDown={handleMouseDown(index)}
          />
        ))}
      </div>
    );
  }
)
Slider.displayName = "Slider"

export { Slider }
