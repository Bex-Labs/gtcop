import { redirect } from "next/navigation";

// The policy library now lives in the Assessment section; GTCOP's own material is in Resources.
export default function LibraryRedirect() {
  redirect("/resources");
}