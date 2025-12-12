import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import "./utils/applyMigration";

createRoot(document.getElementById("root")!).render(<App />);
