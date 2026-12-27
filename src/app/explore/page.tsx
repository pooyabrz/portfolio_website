import { Tools } from "@/components/Tools";
import { canonical } from "@/lib/paths";
export const metadata = { title: "Portfolio tools", alternates: { canonical: canonical("/explore") } };
export default function Explore() {
  return (
    <div className="wrap section">
      <div className="page-heading">
        <p className="eyebrow">AFTER HOURS / INTERACTIVE TOOLS</p>
        <h1>
          Explore<em>.</em>
        </h1>
      </div>
      <Tools />
    </div>
  );
}
