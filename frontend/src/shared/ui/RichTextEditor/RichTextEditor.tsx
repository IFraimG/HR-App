import { symbolsConstraints } from "@shared/config/symbolsConstraints";
import { cn } from "@shared/lib";
import { useEffect, useLayoutEffect, useRef, useState } from "react";


interface RichTextEditorProps {
  label: string;
  value: string;
  onChange: (next: string) => void;
  error?: string;
}

export const RichTextEditor = ({
    label,
    value,
    onChange,
    error,
  }: RichTextEditorProps) => {
    const [isFocused, setIsFocused] = useState(false);
    const editorRef = useRef<HTMLDivElement>(null);
    const isInitializedRef = useRef(false);
    const lastExternalValueRef = useRef<string>(value);
  
    // Initialize content only once
    useEffect(() => {
      if (editorRef.current && !isInitializedRef.current) {
        editorRef.current.innerHTML = value || '<p></p>';
        isInitializedRef.current = true;
        lastExternalValueRef.current = value || '<p></p>';
      }
    }, []);
  
    // Update content only when value changes externally and editor is not focused
    useLayoutEffect(() => {
      if (editorRef.current && isInitializedRef.current && !isFocused && value !== lastExternalValueRef.current) {
        const currentContent = editorRef.current.innerHTML.trim();
        const newContent = (value || '<p></p>').trim();
        if (currentContent !== newContent) {
          editorRef.current.innerHTML = value || '<p></p>';
          lastExternalValueRef.current = value || '<p></p>';
        }
      }
    }, [value, isFocused]);
  
    // NOT USED
    // const handleCommand = (command: string) => {
    //   document.execCommand(command);
    //   if (editorRef.current) {
    //     const newValue = editorRef.current.innerHTML;
    //     lastExternalValueRef.current = newValue;
    //     onChange(newValue);
    //   }
    // };
  
    const handleInput = (event: React.FormEvent<HTMLDivElement>) => {
      const newValue = event.currentTarget.innerHTML;
      lastExternalValueRef.current = newValue;

      // изменить
      if (newValue.length > symbolsConstraints.vacancyDescription) alert("Вы превысили допустимое количество символов при заполнении описания вакансии")
      else onChange(newValue);
    };
  
    const handleBlur = () => {
      setIsFocused(false);
      if (editorRef.current) {
        const currentValue = editorRef.current.innerHTML;
        if (currentValue !== value) {
          onChange(currentValue);
        }
      }
    };
  
    return (
      <div className="w-full">
        <div className="mb-2 flex items-center justify-between">
          <label className="text-sm font-medium text-gray-700">{label}</label>
          {/* <div className="inline-flex gap-2 text-sm text-gray-500">
            <button
              type="button"
              aria-label="Сделать текст жирным"
              tabIndex={0}
              onClick={() => handleCommand('bold')}
              className="rounded border border-gray-200 px-2 py-1 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              B
            </button>
            <button
              type="button"
              aria-label="Сделать текст курсивом"
              tabIndex={0}
              onClick={() => handleCommand('italic')}
              className="rounded border border-gray-200 px-2 py-1 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              I
            </button>
            <button
              type="button"
              aria-label="Добавить маркированный список"
              tabIndex={0}
              onClick={() => handleCommand('insertUnorderedList')}
              className="rounded border border-gray-200 px-2 py-1 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              •
            </button>
            <button
              type="button"
              aria-label="Добавить нумерованный список"
              tabIndex={0}
              onClick={() => handleCommand('insertOrderedList')}
              className="rounded border border-gray-200 px-2 py-1 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              1.
            </button>
          </div> */}
        </div>
        <div
          ref={editorRef}
          role="textbox"
          tabIndex={0}
          aria-label={label}
          contentEditable
          suppressContentEditableWarning
          onInput={handleInput}
          onFocus={() => setIsFocused(true)}
          onBlur={handleBlur}
          className={cn(
            'min-h-[160px] w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
            error && 'border-red-500 focus-visible:ring-red-500'
          )}
        />
        {!isFocused && !value && (
          <p className="mt-2 text-sm text-gray-400">Добавьте описание, обязанности, особенности.</p>
        )}
        {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
      </div>
    );
  };