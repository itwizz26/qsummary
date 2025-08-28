import { useState, useEffect, useRef, type ChangeEvent } from "react";
import axios from "axios";
import Toast from "./components/Toast";
import DragDropFileInput from "./components/DragDropFileInput";

// Spinner component
const Spinner = () => (
  <svg
    className="animate-spin h-5 w-5 text-white inline-block mr-2"
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
  >
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="4"
    ></circle>
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
    ></path>
  </svg>
);

// Dark/Light theme toggle
const ToggleSwitch = ({
  isOn,
  onToggle,
  label = "Toggle theme",
}: {
  isOn: boolean;
  onToggle: () => void;
  label?: string;
}) => (
  <button
    role="switch"
    aria-checked={isOn}
    aria-label={label}
    onClick={onToggle}
    type="button"
    className="relative inline-flex items-center h-8 w-14 rounded-full cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
    aria-live="polite"
  >
    <span
      className={`absolute inset-0 rounded-full transition-colors ${
        isOn ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-600"
      }`}
    ></span>
    <span
      className={`inline-block w-6 h-6 transform bg-white rounded-full shadow-md transition-transform ${
        isOn ? "translate-x-6" : "translate-x-1"
      }`}
    ></span>
  </button>
);

// Types for backend responses
type UploadResponse = { text?: string; error?: string };
type SummarizeResponse = { summary?: string; error?: string };

const App = () => {
  const [file, setFile] = useState<File | null>(null);
  const [summary, setSummary] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [email, setEmail] = useState<string>("");
  const [toast, setToast] = useState<{ message: string; type: string } | null>(
    null
  );

  const summaryRef = useRef<HTMLDivElement>(null);

  // Theme
  const [theme, setTheme] = useState<"light" | "dark">(
    (localStorage.getItem("theme") as "light" | "dark") || "dark"
  );

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    if (summary && summaryRef.current) summaryRef.current.focus();
  }, [summary]);

  const toggleTheme = () => setTheme(prev => (prev === "dark" ? "light" : "dark"));

  // File upload & summary
  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setSummary("");
    try {
      const form = new FormData();
      form.append("file", file);

      const uploadRes = await axios.post<UploadResponse>(
        "http://localhost:8000/upload",
        form
      );

      if (uploadRes.data.error || !uploadRes.data.text) {
        throw new Error(uploadRes.data.error || "Upload failed");
      }

      const summarizeRes = await axios.post<SummarizeResponse>(
        "http://localhost:8000/summarize",
        { text: uploadRes.data.text }
      );

      if (summarizeRes.data.error || !summarizeRes.data.summary) {
        throw new Error(summarizeRes.data.error || "Summarize failed");
      }

      setSummary(summarizeRes.data.summary);
      setToast({ message: "Summary generated successfully!", type: "success" });
    } catch (err: any) {
      console.error(err);
      setToast({ message: err.message || "Something went wrong", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  // Email subscription
  const handleEmail = async () => {
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      setToast({ message: "Please enter a valid email.", type: "error" });
      return;
    }
    try {
      await axios.post("http://localhost:8000/save-email", { email });
      setToast({ message: "Email saved successfully!", type: "success" });
      setEmail("");
    } catch (err) {
      console.error(err);
      setToast({ message: "Failed to save email.", type: "error" });
    }
  };

  const isEmailValid = /\S+@\S+\.\S+/.test(email);

  return (
    <>
      <div className="min-h-screen bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100 px-6 py-10 max-w-2xl mx-auto font-sans transition-colors duration-300" lang="en">
        <header className="mb-10 text-center relative">
          <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-2" tabIndex={-1}>
            📄 QSummary
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            Get AI-powered summaries of your PDFs in seconds
          </p>
          <div className="absolute right-0 top-0 p-2">
            <ToggleSwitch isOn={theme === "dark"} onToggle={toggleTheme} />
          </div>
        </header>

        <section aria-labelledby="upload-label" className="mb-6">
          <label id="upload-label" className="block mb-3 font-medium text-gray-700 dark:text-gray-300">
            Upload your PDF:
          </label>
          <DragDropFileInput onFileSelect={setFile} />
          {file && (
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Selected file: {file.name} ({(file.size / 1024).toFixed(2)} KB)
            </p>
          )}
          <button
            onClick={handleUpload}
            disabled={loading || !file}
            className="mt-4 bg-blue-600 hover:bg-blue-700 transition text-white px-6 py-2 rounded-lg disabled:opacity-50"
            type="button"
            aria-busy={loading}
          >
            {loading && <Spinner />}
            {loading ? "Summarizing..." : "Upload & Summarize"}
          </button>
        </section>

        {summary && (
          <section
            tabIndex={-1}
            ref={summaryRef}
            aria-live="polite"
            aria-atomic="true"
            className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6 rounded-2xl shadow-sm mb-6 transition-colors duration-300 focus:outline-none"
          >
            <h2 className="text-lg font-semibold mb-2 text-gray-800 dark:text-white">🔍 Summary:</h2>
            <pre className="whitespace-pre-wrap text-sm text-gray-700 dark:text-gray-300">{summary}</pre>
          </section>
        )}

        <section className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6 rounded-2xl shadow-sm transition-colors duration-300">
          <h3 className="text-md font-semibold text-gray-800 dark:text-white mb-2">Stay in the loop:</h3>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
              className="bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 p-2 rounded-lg flex-1 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
              aria-invalid={!isEmailValid}
            />
            <button
              onClick={handleEmail}
              disabled={!isEmailValid}
              className="bg-green-600 hover:bg-green-700 transition text-white px-4 py-2 rounded-lg disabled:opacity-50"
            >
              Save Email
            </button>
          </div>
        </section>

        <footer className="text-center text-xs text-gray-500 dark:text-gray-400 mt-10">
          &copy; {new Date().getFullYear()} QSummary — All rights reserved.
        </footer>
      </div>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type as "success" | "error"}
          onClose={() => setToast(null)}
        />
      )}
    </>
  );
};

export default App;
