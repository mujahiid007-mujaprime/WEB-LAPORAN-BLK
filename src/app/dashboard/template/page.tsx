import TemplateLibrary from "@/components/TemplateLibrary";
import templates from "@/data/template-manifest.json";
import sourceFiles from "@/data/source-file-manifest.json";
import imageRefs from "@/data/image-reference-manifest.json";
export default function TemplatePage() { return <TemplateLibrary templates={templates as any[]} sourceFiles={sourceFiles as any[]} imageRefs={imageRefs as any[]} />; }
