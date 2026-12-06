import { notFound } from "next/navigation";
import DocumentBuilder from "@/components/DocumentBuilder";
import { DOCUMENT_CATALOG } from "@/data/document-catalog";
export default async function BuildDocumentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = DOCUMENT_CATALOG.find((d) => d.slug === slug);
  if (!item || item.builder === "nominatif") notFound();
  return <DocumentBuilder item={item!} />;
}
