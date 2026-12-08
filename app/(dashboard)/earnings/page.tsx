import { redirect } from "next/navigation";
// Old address: the page lives at /commissions (correct title and sidebar).
export default function Page() { redirect("/commissions"); }
