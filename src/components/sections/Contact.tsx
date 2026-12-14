"use client";

import { useTranslations } from "next-intl";
import { m } from "framer-motion";
import { siteConfig } from "@/config/site";
import { staggerContainer, fadeInUp } from "@/lib/animations";
import { focusRing } from "@/lib/ui";
import { AnimatedContactForm } from "@/components/ui/AnimatedContactForm";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Section } from "@/components/ui/Section";

export function Contact() {
  const t = useTranslations("contact");

  // The address is in the subtitle, not only behind the footer icon, so a
  // visitor who would rather write from their own mail client never has to
  // hunt for it or trust the form.
  const description = t.rich("description", {
    email: siteConfig.links.email,
    link: (chunks) => (
      <a
        href={`mailto:${siteConfig.links.email}`}
        className={`rounded-sm text-emerald-700 underline decoration-emerald-600/40 underline-offset-4 hover:decoration-emerald-600 dark:text-emerald-400 dark:decoration-emerald-400/40 ${focusRing}`}
      >
        {chunks}
      </a>
    ),
  });

  return (
    <Section id="contact" spacing="loose">
      <m.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
        variants={staggerContainer}
      >
        <SectionHeading label="contact" title={t("title")} subtitle={description} />

        <m.div variants={fadeInUp}>
          <AnimatedContactForm />
        </m.div>
      </m.div>
    </Section>
  );
}
