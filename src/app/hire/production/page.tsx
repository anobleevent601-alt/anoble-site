import { permanentRedirect } from "next/navigation";

/** Production stock now sits in the main hire shop with prices (Nia, 21 Dec 2026). */
export default function ProductionPage() {
  permanentRedirect("/hire?dept=production");
}
