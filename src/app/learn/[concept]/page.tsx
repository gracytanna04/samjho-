import { notFound } from "next/navigation";
import { ConceptScreen } from "@/components/screens/ConceptScreen";
import { CONCEPTS, getConcept } from "@/content/concepts";

// Build one page per concept ahead of time.
export function generateStaticParams() {
  return CONCEPTS.map((c) => ({ concept: c.id }));
}

export default async function Page({ params }: PageProps<"/learn/[concept]">) {
  const { concept } = await params;
  const found = getConcept(concept);
  if (!found) notFound();
  return <ConceptScreen conceptId={found.id} />;
}
