import Link from "next/link";
import CommunityForm from "../CommunityForm";

export const metadata = { title: "Add country | Admin" };

export default function NewCommunityPage() {
  return (
    <>
      <p className="breadcrumbs"><Link href="/admin/communities">Country communities</Link> / Add</p>
      <h1>Add a country</h1>
      <CommunityForm />
    </>
  );
}