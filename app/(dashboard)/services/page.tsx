import { redirect } from "next/navigation";
// Old address: the page lives at /learn/knowledge (correct title and sidebar).
export default function Page() { redirect("/learn/knowledge"); }
