import { notFound } from "next/navigation";
// Unknown URLs on the live site render the branded 404 (app/(site)/not-found.tsx).
export default function Missing() { notFound(); }
