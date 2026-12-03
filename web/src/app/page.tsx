import { GalleryHome } from "@/components/GalleryHome";
import {
  getJaLocale,
  getPlaybooks,
  getRegistry,
  getTokenPriors,
} from "@/lib/data";

export default function HomePage() {
  const registry = getRegistry();
  const jaLocale = getJaLocale();
  const priors = getTokenPriors();
  const playbooks = getPlaybooks();

  return (
    <GalleryHome
      registry={registry}
      jaLocale={jaLocale}
      priors={priors}
      playbooks={playbooks}
    />
  );
}
