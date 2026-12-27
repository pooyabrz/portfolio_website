import Link from "next/link";
import { notFound } from "next/navigation";
import { experiments } from "@/content/experiments";
import { Experiment } from "@/components/Experiment";
import { NeuralPlayground } from "@/components/NeuralPlayground";
import { canonical } from "@/lib/paths";
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return experiments.map(([slug]) => ({ slug }));
}
export async function generateMetadata({ params }: Props) {
  const { slug } = await params,
    row = experiments.find((r) => r[0] === slug);
  return { title: row?.[1], description: row?.[3], alternates: { canonical: canonical("/lab/" + slug) } };
}
export default async function Page({ params }: Props) {
  const { slug } = await params,
    row = experiments.find((r) => r[0] === slug);
  if (!row) notFound();
  return (
    <div className="wrap experiment-page">
      <Link className="back-link" href="/lab#experiments">
        ← ALL EXPERIMENTS
      </Link>
      <p className="eyebrow">LAB / {row[2]}</p>
      <h1>
        {row[1]}
        <em>.</em>
      </h1>
      <p>{row[3]} This educational example uses local, synthetic data.</p>
      {slug === "neural-network" ? <NeuralPlayground /> : <Experiment key={slug} slug={slug} />}
    </div>
  );
}
