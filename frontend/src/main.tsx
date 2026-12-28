import { createRoot } from "react-dom/client";
import "./echocore/design-system/layout.css";
import "./echocore/app/entry.css";
import { Entry } from "./echocore/app/Entry";

// Discard foreign history before React or any authenticated reader starts.
if (location.hash || history.state)
  history.replaceState(
    null,
    "",
    location.pathname + location.search + "#selection",
  );

// On Windows WebKit even a finished native transition can leave recurring
// 30 ms frame gaps. Default to the existing per-visit control before paint.
// Never write a preference or override the user's choice during navigation.
if (
  navigator.platform === "Win32" &&
  "safari" in window &&
  CSS.supports("-webkit-backdrop-filter", "blur(1px)") &&
  document.documentElement.dataset.reduce == null
)
  document.documentElement.dataset.reduce = "true";

createRoot(document.getElementById("root")!).render(<Entry />);
