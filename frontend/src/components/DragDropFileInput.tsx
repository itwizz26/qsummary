import { useRef, useState, type ChangeEvent, type DragEvent } from "react";

type Props = {
  onFileSelect: (file: File | null) => void;
};

const DragDropFileInput = ({ onFileSelect }: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (file.type !== "application/pdf") {
      alert("Only PDF files are allowed.");
      return;
    }
    onFileSelect(file);
  };

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  };

  const onDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(true);
  };

  const onDragLeave = () => {
    setDragOver(false);
  };

  return (
    <div
      onDrop={onDrop}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onClick={() => inputRef.current?.click()}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          inputRef.current?.click();
        }
      }}
      className={`flex items-center justify-center h-32 border-2 border-dashed rounded-lg cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors ${
        dragOver ? "border-blue-500 bg-blue-50 dark:bg-gray-700" : "border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900"
      }`}
      role="button"
      aria-label="Upload PDF file"
    >
      <span className="text-gray-500 dark:text-gray-400">
        Drag & drop your PDF here, or click to select
      </span>
      <input
        type="file"
        accept="application/pdf"
        ref={inputRef}
        onChange={onChange}
        className="hidden"
      />
    </div>
  );
};

export default DragDropFileInput;
