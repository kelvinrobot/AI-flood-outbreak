import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import "./lib/chart-setup"; // Import chart registry

createRoot(document.getElementById("root")!).render(<App />);
