import { GalleryHome } from "@/components/GalleryHome";
import {
  getGuardrailsIndex,
  getJaLocale,
  getPlaybooks,
  getRegistry,
  getTokenPriors,
} from "@/lib/data";

export default function HomePage() {
  const registry = getRegistry();
  const guardrails = getGuardrailsIndex();
  const jaLocale = getJaLocale();
  const priors = getTokenPriors();
  const playbooks = getPlaybooks();

  return (
    <GalleryHome
      registry={registry}
      guardrails={guardrails}
      jaLocale={jaLocale}
      priors={priors}
      playbooks={playbooks}
    />
  );
}
