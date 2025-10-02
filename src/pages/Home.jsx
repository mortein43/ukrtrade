import { useEffect, useState, useRef, lazy, Suspense } from "react";
import CategoryList from "../components/CategoryList";
import { useTranslation } from "react-i18next";
import { Helmet } from "react-helmet-async";
import { getThumbnailUrl } from "../services/productService";
const ProductCard = lazy(() => import("../components/ProductCard/ProductCard"));

export default function Home({ isFooterOpen }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);

  const { t, i18n } = useTranslation();

  useEffect(() => {
    if (categories.length > 0) {
      setSelectedCategoryId(categories[0].id);
    }
  }, [categories]);

  useEffect(() => {
    loadData(i18n.language);
  }, [i18n.language]);

  const loadData = async (lang) => {
    setLoading(true);
    try {
      const [productRes, categoryRes] = await Promise.all([
        fetch(`/api/products?lang=${lang}`),
        fetch(`/api/categories?lang=${lang}`),
      ]);

      if (!productRes.ok || !categoryRes.ok) {
        throw new Error(
          `Помилка ${productRes.status} / ${categoryRes.status} при завантаженні`
        );
      }

      const productsData = await productRes.json();
      const categoriesData = await categoryRes.json();

      setProducts(productsData);
      setCategories(categoriesData);
    } catch (err) {
      setError(err.message || "Невідома помилка");
    } finally {
      setLoading(false);
    }
  };

  const categoryRef = useRef();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (categoryRef.current && !categoryRef.current.contains(e.target)) {
        setIsCategoryOpen(false);
      }
    };
    if (isCategoryOpen)
      document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isCategoryOpen]);

  useEffect(() => {
    if (isCategoryOpen) {
      document.body.classList.add("overflow-hidden");
    } else {
      document.body.classList.remove("overflow-hidden");
    }
    return () => document.body.classList.remove("overflow-hidden");
  }, [isCategoryOpen]);

  if (loading) return <p>{t("loading")}</p>;
  if (error) return <p>{error}</p>;

  const filteredProducts = selectedCategoryId
    ? products.filter((product) => product.category_id === selectedCategoryId)
    : products;

  const mainProduct = filteredProducts.length > 0 ? filteredProducts[0] : null;

  const productSchema = mainProduct
    ? {
        "@context": "https://schema.org/",
        "@type": "Product",
        name: mainProduct.title,
        image: `https://ukrtrade.eu${getThumbnailUrl(mainProduct.images?.[0])}`,
        description: mainProduct.short_description,
        offers: {
          "@type": "Offer",
          availability: "https://schema.org/InStock",
          url: `https://ukrtrade.eu/${i18n.language}/${mainProduct.category_slug}/${mainProduct.slug}`,
          price: mainProduct.price.toString(),
          priceCurrency: "USD",
        },
      }
    : null;

  return (
    <>
      <Helmet>
        <meta name="description" content={t("meta.description")} />
        <title>{t("meta.title")}</title>
        <link rel="canonical" href={`https://ukrtrade.eu/${i18n.language}/`} />
        <link rel="alternate" href="https://ukrtrade.eu/en/" hreflang="en" />
        <link rel="alternate" href="https://ukrtrade.eu/uk/" hreflang="uk" />
        <link rel="alternate" href="https://ukrtrade.eu/ro/" hreflang="ro" />
        <script type="application/ld+json">
          {JSON.stringify(productSchema)}
        </script>
      </Helmet>
      <button
        className={` ${
          i18n.language == "en" ? "-translate-x-[29px]" : "-translate-x-[27px]"
        } fixed top-1/2 left-0 -translate-y-1/2 rotate-90 text-sm bg-[#202B46] text-white px-2 py-[2px] md:hidden z-30`}
        onClick={() => setIsCategoryOpen(true)}
      >
        {t("categories")}
      </button>
      <section className="container mx-auto px-6 flex justify-center md:gap-20 lg:gap-40">
        <section
          className={`py-6 fixed top-0 flex flex-col justify-center px-4 left-0 h-full w-64 bg-white z-40 shadow-md transform transition-transform duration-300 ease-in-out md:static md:transform-none ${
            isCategoryOpen ? "translate-x-0" : "-translate-x-full"
          }`}
          ref={categoryRef}
        >
          <h2 className="font-roboto font-medium text-2xl mb-4">
            {t("categories")}
          </h2>
          <CategoryList
            categories={categories}
            selectedCategoryId={selectedCategoryId}
            onSelectCategory={(id) => {
              setSelectedCategoryId(id);
              setIsCategoryOpen(false);
            }}
          />
        </section>
        <Suspense fallback={<div>{t("loading")}</div>}>
          <section
            className={`grid grid-cols-1 sm:grid-cols-2 gap-8 py-6 mb-6 ${
              isCategoryOpen || isFooterOpen
                ? "pointer-events-none opacity-40"
                : ""
            }`}
          >
            {filteredProducts.map((product) => (
              <ProductCard product={product} key={product.id} />
            ))}
          </section>
        </Suspense>
      </section>
    </>
  );
}
