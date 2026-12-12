import { createClient } from "@/lib/supabase/server";
import { SETTINGS, IMPACT_PATH_KEY, getSettings } from "@/lib/site";
import SettingsForm from "./SettingsForm";

export const metadata = { title: "Site settings | GTCOP Admin" };

export default async function AdminSettingsPage() {
  const supabase = await createClient();
  const values = await getSettings(supabase, [...SETTINGS.map((s) => s.key), IMPACT_PATH_KEY]);

  return (
    <>
      <div className="page-head">
        <h1>Site settings</h1>
      </div>
      <p className="muted">Links and files used in several places on the website. Changes appear as soon as you save.</p>
      <SettingsForm initial={values} />
    </>
  );
}