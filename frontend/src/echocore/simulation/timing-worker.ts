import { runWhatIf } from "./timing";
self.onmessage = ({ data }) => {
  try {
    self.postMessage({
      binding: data.binding,
      seed: data.input.seed,
      result: runWhatIf(data.input),
    });
  } catch {
    self.postMessage({ binding: data.binding });
  }
};
