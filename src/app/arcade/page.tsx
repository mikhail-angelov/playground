import { pageMetadata } from "@/lib/seo";
import Arcade from "./Arcade";

export const metadata = pageMetadata("/arcade");

export default function Page() {
  return <Arcade />;
}
