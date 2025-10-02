import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { lazy, Suspense } from "react";
import { Helmet } from "react-helmet-async";
import { getThumbnailUrl } from "../services/productService";

const SwiperGallery = lazy(() => import("../components/SwiperGallery"));
const MarkdownRenderer = lazy(() => import("../components/MarkgownRenderer"));

export default function ProductPage() {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { slug, lang } = useParams();

  useEffect(() => {
    if (lang && i18n.language !== lang) {
      i18n.changeLanguage(lang);
    }
  }, [lang, i18n]);

  useEffect(() => {
    fetch(`/api/products/slug/${slug}?lang=${lang}`)
      .then((res) => res.json())
      .then((data) => {
        setProduct(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(`Не вдалося завантажити товар: ${err}`);
        setLoading(false);
      });
  }, [slug, lang]);

  if (loading) {
    return (
      <section className="container mx-auto font-roboto px-6 pb-4 min-h-[600px] flex items-center justify-center">
        <p>{t("loading")}</p>
      </section>
    );
  }
  if (error) return <p>{error}</p>;

  const images =
    Array.isArray(product.images) && product.images.length
      ? product.images
      : product.image_url
      ? [product.image_url]
      : [];

  return (
    <>
      {product && (
        <Helmet>
          {images[0] && (
            <link
              rel="preload"
              as="image"
              href={`https://ukrtrade.eu${getThumbnailUrl(images[0])}`}
              imagesrcset={`https://ukrtrade.eu${getThumbnailUrl(images[0])}`}
              type="image/webp"
            />
          )}
          <title>{product.title}</title>
          <meta name="description" content={product.short_description} />
          <link
            rel="canonical"
            href={`https://ukrtrade.eu/${lang}/${product.category_slug}/${product.slug}`}
          />
          <link
            rel="alternate"
            href={`https://ukrtrade.eu/en/${product.category_slug}/${product.slug}`}
            hreflang="en"
          />
          <link
            rel="alternate"
            href={`https://ukrtrade.eu/uk/${product.category_slug}/${product.slug}`}
            hreflang="uk"
          />
          <link
            rel="alternate"
            href={`https://ukrtrade.eu/ro/${product.category_slug}/${product.slug}`}
            hreflang="ro"
          />
          <script type="application/ld+json">
            {JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Product",
              name: product.title,
              brand: {
                "@type": "Organization",
                name: "Ukrtrade Group SRL",
              },
              image:
                Array.isArray(product.images) && product.images?.length
                  ? product.images.map((img) => `https://ukrtrade.eu${img}`)
                  : [`https://ukrtrade.eu/logo.svg`],
              sku: product.id,
              offers: {
                "@type": "Offer",
                url: `https://ukrtrade.eu/${lang}/${product.category_slug}/${product.slug}`,
                availability: "https://schema.org/InStock",
                price: product.price.toString(),
                priceCurrency: "USD",
                priceSpecification: {
                  "@type": "PriceSpecification",
                  price: product.price.toString(),
                  priceCurrency: "USD",
                },
                priceValidUntil: "2025-12-31",
              },
            })}
          </script>
        </Helmet>
      )}

      <section className="container mx-auto font-roboto px-6 pb-4 min-h-[1230px]">
        <div className="flex justify-center">
          <button
            onClick={() => navigate(-1)}
            className="mb-2 w-10 h-10 pr-2 bg-[#202B46] text-white rounded-full hover:bg-[#1a2238] transition flex items-center justify-center text-xl"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="15 6 9 12 15 18" />
              <line x1="9" y1="12" x2="23" y2="12" />
            </svg>
          </button>
        </div>
        <div className="flex flex-col md:flex-row gap-4">
          <div
            className={`flex flex-col items-center md:items-start gap-4 ${
              product.properties > 0 && "min-h-[500px]"
            }`}
          >
            <div className="select-none w-full max-w-[320px] aspect-[4/3] relative overflow-visible">
              <Suspense
                fallback={
                  <div className="absolute inset-0 bg-gray-100 animate-pulse" />
                }
              >
                <SwiperGallery images={images} />
              </Suspense>
            </div>
            {product.properties &&
              Object.keys(product.properties).length > 0 && (
                <div className="font-medium mt-16 w-72">
                  <h3 className="text-lg md:text-2xl text-center">
                    {t("features")}:
                  </h3>
                  <ul>
                    {Object.entries(product.properties).map(([key, value]) => (
                      <li className="text-xs md:text-base" key={key}>
                        <strong>{key}: </strong>
                        <span className="text-[#5B5A5A]">{value}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
          </div>
          <div
            className={`flex flex-col gap-2 md:gap-6 w-full text-[#202B46] ${
              Object.keys(product.properties).length > 0 ? "mt-4" : "mt-14"
            }  md:min-h-[1155px]`}
          >
            <h1 className="text-lg md:text-3xl font-medium text-center ">
              {product.title}
            </h1>
            <div className="prose max-w-none mb-8">
              <Suspense fallback={<p>{t("loading")}</p>}>
                <MarkdownRenderer>{product.description}</MarkdownRenderer>
              </Suspense>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
