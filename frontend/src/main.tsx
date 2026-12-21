import { createRoot } from "react-dom/client";
import "./room.css";
import "./echocore/app/entry.css";
import { Entry } from "./echocore/app/Entry";

createRoot(document.getElementById("root")!).render(<Entry />);
