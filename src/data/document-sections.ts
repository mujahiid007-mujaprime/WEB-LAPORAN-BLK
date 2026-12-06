import raw from "./document-sections.json";
export type DocumentLeaf = { slug: string; title: string; kind: "document" };
export type DocumentNode = DocumentLeaf | { title: string; kind: "heading"; children: DocumentLeaf[] };
export type DocumentSection = { title: string; items: DocumentNode[] };
export const DOCUMENT_SECTIONS = raw as DocumentSection[];
export const DOCUMENT_ITEMS: DocumentLeaf[] = DOCUMENT_SECTIONS.flatMap((section) =>
  section.items.flatMap((item) => item.kind === "document" ? [item] : item.children)
);
