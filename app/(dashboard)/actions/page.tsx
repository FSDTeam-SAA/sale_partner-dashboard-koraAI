import { redirect } from "next/navigation";
// Old address: the page lives at /workflows (correct title and sidebar).
export default function Page() { redirect("/workflows"); }
