import TemplateLibrary from "@/components/TemplateLibrary";
import manifest from "@/data/template-manifest.json";
export default function TemplatePage(){return <TemplateLibrary templates={manifest as any[]}/>;}
