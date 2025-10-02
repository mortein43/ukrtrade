import { useTranslation } from "react-i18next";
import { Helmet } from "react-helmet-async";

export default function Contact() {
  const { t, i18n } = useTranslation();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Ukrtrade Group SRL",
    url: `https://ukrtrade.eu/${i18n.language}/contact`,
    email: "ukrtrade.g@gmail.com",
    telephone: "40722867855",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Șos. Mihai Bravu 255, et. 2, Sector 3",
      addressLocality: "București",
      addressCountry: "Romania",
    },
    vatID: "RO49898444",
    identifier: {
      "@type": "PropertyValue",
      name: "Reg Number",
      value: "J40/7379/2024",
    },
  };
  return (
    <>
      <Helmet>
        <title>{t("contactPage.title")}</title>
        <meta name="description" content={t("contactPage.description")} />
        <meta name="robots" content="index, follow" />
        <link
          rel="canonical"
          href={`https://ukrtrade.eu/${i18n.language}/contact`}
        />
        <link
          rel="alternate"
          href={`https://ukrtrade.eu/en/contact`}
          hreflang="en"
        />
        <link
          rel="alternate"
          href={`https://ukrtrade.eu/uk/contact`}
          hreflang="uk"
        />
        <link
          rel="alternate"
          href={`https://ukrtrade.eu/ro/contact`}
          hreflang="ro"
        />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>
      <section className="container mx-auto pb-6">
        <h1 className="text-center text-xl font-bold mb-4 md:text-2xl">
          UKRTRADE GROUP S.R.L.
        </h1>
        <div className="flex flex-col gap-4 md:flex-row md:justify-center md:gap-10">
          <div className="w-auto h-[220px] rounded-lg overflow-hidden shadow-md p-4">
            <iframe
              title="Company location on Google Maps"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1233.0381045123195!2d26.137397121919637!3d44.429309415671575!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x40b1feda6181673d%3A0x75c72f7d9906a623!2zyJhvcy4gTWloYWkgQnJhdnUgMjU1LCBCdWN1cmXImXRpLCDQoNGD0LzRi9C90LjRjw!5e0!3m2!1sru!2sua!4v1751976658286!5m2!1sru!2sua"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>
          <address className="not-italic mx-4 text-sm md:text-base">
            <p>
              <strong>{t("contacts.adress")}: </strong>
              {t("contacts.address.street")}
              {t("contacts.address.floor")}
              {t("contacts.address.city")}
              {t("contacts.address.country")}
            </p>
            <p>
              <strong>{t("contacts.regNumber")} </strong>
              J40/7379/2024
            </p>
            <p>
              <strong>CUI:</strong> RO49898444
            </p>
            <p>
              <strong>EORI:</strong> RO49898444
            </p>
            <p>
              <strong>{t("contacts.email")}</strong>
              <a
                className="hover:opacity-50"
                href="mailto:ukrtrade.g@gmail.com"
              >
                ukrtrade.g@gmail.com
              </a>
            </p>
            <p className="mb-12">
              <strong>{t("contacts.phone")}</strong>
              <a className="hover:opacity-50" href="tel:+40722867855">
                +40 (72) 286-7855
              </a>
            </p>
          </address>
        </div>
      </section>
    </>
  );
}
