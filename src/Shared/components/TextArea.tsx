// src/components/PostTextArea.tsx (or wherever you keep your components)

import React, { useEffect, useRef, type TextareaHTMLAttributes } from 'react';

// Extend TextareaHTMLAttributes to inherit all standard textarea props
// and add our custom ones.
interface PostTextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string; // Optional label for the textarea
  // `value` and `onChange` are already included from TextareaHTMLAttributes
  // but explicitly defining them helps with clarity and ensuring they are passed.
  // value: string;
  // onChange: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
}

const TextArea: React.FC<PostTextAreaProps> = ({
  label,
  id, // Destructure id to link with label
  name,
  value,
  onChange,
  placeholder = "What's on your mind?", // Default placeholder
  rows = 1, // Default number of rows
  className = '', // Default to an empty string to safely append Tailwind classes
  ...rest // Capture any other standard textarea props
}) => {
  const generatedId = id || `textarea-${Math.random().toString(36).substr(2, 9)}`;
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {

        if (textareaRef.current) {
            const textarea = textareaRef.current;
            
            // Step A: Reset height to 'auto'. This ensures the textarea can shrink
            // if lines of content are deleted.
            textarea.style.height = 'auto';
            
            // Step B: Set the new height based on the scrollHeight, which is the 
            // exact height needed to show all content without a scrollbar.
            // Adding a small buffer (e.g., 2px) can help prevent flicker.
            textarea.style.height = `${textarea.scrollHeight + 2}px`;
        }
    }, [value]);


  return (
    <div className="mb-4 w-full">
      {label && (
        <label htmlFor={generatedId} className="block text-left text-[14px] font-semibold text-[#120a16] mb-1">
          {label}
        </label>
      )}
      <textarea
      ref={textareaRef}
        id={generatedId}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        className={`
          mt-1 block w-full rounded-[14px] px-4 py-3
          bg-white border border-[#e9e9ec] text-[#120a16] placeholder:text-[#8e8496]
          focus:outline-none focus:ring-4 focus:ring-[#120a16]/[0.06] focus:border-[#120a16]
          sm:text-sm
          resize-none
          overflow-y min-h-[2.5rem] max-h-[5rem]
          ${className}
        `}
        {...rest} // Spread any additional props like `readOnly`, `disabled`, etc.
      />
    </div>
  );
};

export default TextArea;