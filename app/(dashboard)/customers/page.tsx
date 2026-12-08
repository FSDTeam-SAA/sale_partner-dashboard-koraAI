import { redirect } from "next/navigation";
// Old address: the page lives at /organizations (correct title and sidebar).
export default function Page() { redirect("/organizations"); }
