import { redirect } from "next/navigation";
// Old address: the page lives at /learn/help (correct title and sidebar).
export default function Page() { redirect("/learn/help"); }
