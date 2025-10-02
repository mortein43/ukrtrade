import { Link } from "react-router-dom";
import { getThumbnailUrl } from "../../services/productService";
import { useTranslation } from "react-i18next";

export default function ProductCard({ product }) {
  const { i18n } = useTranslation();
  const lang = i18n.language.split("-")[0];
  return (
    <Link to={`/${lang}/${product.category_slug}/${product.slug}`}>
      <section className="max-w-[250px] max-h-[400px] min-h-[330px] md:min-h-[330px] border-2 border-[#AEABAB] p-4 rounded-3xl shadow-xl hover:shadow-2xl transition flex flex-col justify-around text-center cursor-pointer">
        <img
          className="w-full h-auto object-cover rounded-xl"
          src={`${getThumbnailUrl(product.images?.[0])}`}
          alt={product.slug}
          width={214}
          height={214}
        />
        <p className="text-xl xl:text-xl lg:text-[1.15rem] font-roboto font-medium">
          {product.title}
        </p>
      </section>
    </Link>
  );
}
