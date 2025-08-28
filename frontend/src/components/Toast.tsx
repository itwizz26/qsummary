import { useEffect } from "react";

type ToastProps = {
  message: string;
  type?: "success" | "error" | "info";
  duration?: number;
  onClose: () => void;
};

const Toast = ({ message, type = "info", duration = 4000, onClose }: ToastProps) => {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  let bgColor = "bg-gray-800 text-white";
  if (type === "success") bgColor = "bg-green-600 text-white";
  else if (type === "error") bgColor = "bg-red-600 text-white";

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 p-4 rounded-lg shadow-lg ${bgColor} z-50`}
    >
      {message}
      <button
        onClick={onClose}
        className="ml-2 font-bold focus:outline-none"
        aria-label="Close notification"
      >
        ×
      </button>
    </div>
  );
};

export default Toast;
