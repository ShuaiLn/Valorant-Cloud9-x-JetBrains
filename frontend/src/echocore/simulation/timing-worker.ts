import { boundedRequest, boundedReply } from "../services/envelope";
import { runWhatIf } from "./timing";
self.onmessage = ({ data }) => {
  try {
    boundedRequest(data);
    self.postMessage(
      boundedReply({
        binding: data.binding,
        seed: data.input.seed,
        result: runWhatIf(data.input),
      }),
    );
  } catch {
    self.postMessage({ binding: data.binding });
  }
};
