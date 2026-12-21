import { useLayoutEffect, type ReactNode } from "react";
import { Resources } from "../../Resources";
import { Codes } from "../../Access";
import { Integrations } from "../../Integrations";
import { AISettings } from "../../AISettings";
export default function Management({ header }: { header: ReactNode }) {
  useLayoutEffect(() => {
    const reset = () => {
      if (location.hash) history.replaceState(null, "", location.pathname);
    };
    reset();
    window.addEventListener("hashchange", reset);
    document.title = "Administrator Management · EchoCore";
    document.querySelector("h1")?.focus();
    return () => window.removeEventListener("hashchange", reset);
  }, []);
  return (
    <>
      <header className="ec-bar management">{header}</header>
      <div className="surface management-body">
        <h1 tabIndex={-1}>Administrator Management</h1>
        <Codes />
        <Resources />
        <Integrations admin />
        <AISettings />
      </div>
    </>
  );
}
