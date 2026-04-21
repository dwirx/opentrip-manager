import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { runSeed } from "./lib/seed";

runSeed();

createRoot(document.getElementById("root")!).render(<App />);
