import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";
import { getThumbnailUrl } from "../services/productService";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

export default function SwiperGallery({ images }) {
  return (
    <div className="select-none w-full max-w-[320px] pb-6">
      <Swiper
        spaceBetween={20}
        slidesPerView={1}
        loop
        modules={[Navigation, Pagination]}
        navigation
        pagination={{ clickable: true }}
        className="z-50"
      >
        {images.map((img, idx) => (
          <SwiperSlide key={idx}>
            <img
              src={`${getThumbnailUrl(img)}`}
              alt={`Зображення ${idx + 1}`}
              width={320}
              height={292}
              className="w-[320px] h-[292px] object-fill rounded aspect-square"
              style={{ aspectRatio: "1 / 1" }}
            />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
