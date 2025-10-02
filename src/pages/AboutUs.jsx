import { useTranslation, Trans } from "react-i18next";
import { Helmet } from "react-helmet-async";

export default function AboutUs() {
  const { t, i18n } = useTranslation();
  const fieldsList = t("about.fields.list", { returnObjects: true });
  const advantagesList = t("about.advantages.list", { returnObjects: true });
  return (
    <>
      <Helmet>
        <title>{t("aboutPage.title")}</title>
        <meta name="description" content={t("aboutPage.description")} />
        <meta name="robots" content="index, follow" />
        <link
          rel="canonical"
          href={`https://ukrtrade.eu/${i18n.language}/aboutus`}
        />
        <link
          rel="alternate"
          href="https://ukrtrade.eu/en/aboutus"
          hreflang="en"
        />
        <link
          rel="alternate"
          href="https://ukrtrade.eu/uk/aboutus"
          hreflang="uk"
        />
        <link
          rel="alternate"
          href="https://ukrtrade.eu/ro/aboutus"
          hreflang="ro"
        />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "AboutPage",
            mainEntity: {
              "@type": "Organization",
              name: "Ukrtrade Group SRL",
              url: "https://ukrtrade.eu",
              logo: "https://ukrtrade.eu/logo.svg",
            },
            name: t("aboutPage.title"),
            description: t("aboutPage.description"),
            url: "https://ukrtrade.eu/${i18n.language}/aboutus",
          })}
        </script>
      </Helmet>
      <section className="container mx-auto px-4 font-roboto">
        <h1 className="text-2xl font-bold mb-2 text-center">{t("about.h1")}</h1>
        <p className="mb-4">
          <Trans
            i18nKey="about.companyIntro"
            components={{ bold: <strong /> }}
          />
        </p>
        <p className="mb-4">{t("about.reputation")}</p>
        <h2 className="text-xl font-semibold mb-2">{t("about.fields")}</h2>
        <ul className="list-disc pl-6 space-y-2">
          {fieldsList.map((_, index) => (
            <li key={index}>
              <Trans
                i18nKey={`about.fields.list.${index}`}
                components={{ bold: <strong /> }}
              />
            </li>
          ))}
        </ul>
        <p className="my-4">
          <Trans i18nKey={"about.goal"} components={{ bold: <strong /> }} />
        </p>
        <p className="my-4">{t("about.partners")}</p>
        <h2 className="text-xl font-semibold mb-2">{t("about.whyChooseUs")}</h2>
        <ul className="list-disc pl-6 space-y-2">
          {advantagesList.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <p className="m-2 font-medium mb-16">
          <Trans i18nKey={"about.closing"} components={{ bold: <strong /> }} />
        </p>
      </section>
    </>
  );
}
