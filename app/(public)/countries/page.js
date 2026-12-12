import { redirect } from "next/navigation";

// The main website's Countries menu is now Country communities
export default function CountriesRedirect() {
  redirect("/communities");
}