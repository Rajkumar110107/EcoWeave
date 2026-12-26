import type { Metadata } from "next";
import { PageFrame } from "@/components/page-frame";
import { ContactPageContent } from "@/components/pages/contact-page-content";

export const metadata: Metadata = {
  title: "Contact — EcoWeave Technologies",
  description:
    "Contact EcoWeave Technologies regarding internships, online courses, research ideas, campus ambassador chapters, or academic collaboration.",
};

export default function ContactPage() {
  return (
    <PageFrame>
      <ContactPageContent />
    </PageFrame>
  );
}
