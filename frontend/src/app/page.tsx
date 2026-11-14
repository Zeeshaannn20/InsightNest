import type { Metadata } from "next";
import HomePage from "@/components/HomePage";
import { latestGuides } from "@/lib/guides";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = {
  ...pageMeta(
    "Data Analytics & Product Management Courses",
    "Live weekend courses in data analytics and product management, taught by industry instructors in Hindi and English. Real projects and placement preparation for ₹2,999.",
    "/"
  ),
  title: { absolute: "Data Analytics & Product Management Courses | InsightNest" },
};

// Refresh the guide links when new articles are published.
export const revalidate = 3600;

export default async function Page() {
  return <HomePage guides={await latestGuides()} />;
}
