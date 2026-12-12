import { redirect } from "next/navigation";

// Study materials (toolkits) now live in the Assessment section
export default function StudyMaterialsRedirect() {
  redirect("/assessment/study-materials");
}