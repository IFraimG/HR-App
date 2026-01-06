import { useEffect, useRef } from "react";


interface FilterDropdownProps {
    isOpen: boolean;
    onClose: () => void;
    position: { top: number; left: number };
    children: React.ReactNode;
}
  
export const FilterDropdown = ({ isOpen, onClose, position, children }: FilterDropdownProps) => {
    const dropdownRef = useRef<HTMLDivElement>(null);
  
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
          onClose();
        }
      };
  
      if (isOpen) {
        document.addEventListener('mousedown', handleClickOutside);
      }
  
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }, [isOpen, onClose]);
  
    if (!isOpen) return null;
  
    return (
      <div
        ref={dropdownRef}
        className="absolute z-50 mt-1 w-56 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5"
        style={{ top: `${position.top}px`, left: `${position.left}px` }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-3">{children}</div>
      </div>
    );
}