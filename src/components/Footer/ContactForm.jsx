import { useState } from "react";
import { useTranslation } from "react-i18next";

export default function ContactForm({ onSubmitCallback }) {
  const { t } = useTranslation();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");

  const validate = () => {
    const newErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.name.trim()) newErrors.name = t("validateNameFromForm");
    if (!formData.email.trim()) {
      newErrors.email = t("validateEmail");
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = t("vvalidateEmailFormat");
    }
    if (!formData.phone.trim()) newErrors.phone = t("validatePhone");
    else if (!/^(\+)?\d{1,12}$/.test(formData.phone))
      newErrors.phone = t("validatePhoneFormat");
    if (!formData.message.trim()) newErrors.message = t("validateMessage");

    return newErrors;
  };

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      const response = await fetch(`/api/send-message`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Щось пішло не так");
      }

      setSuccessMessage("Форма успішно відправлена!");
      setTimeout(() => setSuccessMessage(""), 3000);
      setFormData({ name: "", email: "", phone: "", message: "" });
      setErrors({});
      if (onSubmitCallback) onSubmitCallback();
    } catch (err) {
      setErrors({ general: err.message });
    }
  };

  return (
    <>
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 md:w-[500px]"
      >
        <div className="flex flex-col md:flex-row gap-4 justify-around">
          <div className="flex flex-col gap-4 text-black">
            <label className="sr-only" htmlFor="name">
              {t("name")}
            </label>
            <input
              className="border border-[#AEABAB] rounded-[20px] h-8 pl-6 "
              id="name"
              name="name"
              type="text"
              placeholder={t("name")}
              value={formData.name}
              onChange={handleChange}
            />
            {errors.name && (
              <p className="text-red-500 text-sm">{errors.name}</p>
            )}
            <label className="sr-only" htmlFor="email">
              {t("email")}
            </label>
            <input
              className="border border-[#AEABAB] rounded-[20px] w-full h-8 pl-6"
              id="email"
              name="email"
              type="email"
              placeholder={t("email")}
              value={formData.email}
              onChange={handleChange}
            />
            {errors.email && (
              <p className="text-red-500 text-sm">{errors.email}</p>
            )}
            <label className="sr-only" htmlFor="phone">
              {t("phone")}
            </label>
            <input
              className="border border-[#AEABAB] rounded-[20px] h-8 w-full pl-6 no-spinner"
              id="phone"
              name="phone"
              type="number"
              placeholder={t("phone")}
              value={formData.phone}
              onChange={handleChange}
            />
            {errors.phone && (
              <p className="text-red-500 text-sm">{errors.phone}</p>
            )}
          </div>
          <div>
            <label className="sr-only" htmlFor="message">
              {t("message")}
            </label>
            <textarea
              className="border border-[#AEABAB] rounded-[20px] md:max-h-52 h-full pl-6 resize-none w-full md:w-56 text-black"
              id="message"
              name="message"
              placeholder={t("message")}
              value={formData.message}
              onChange={handleChange}
            />
            {errors.message && (
              <p className="text-red-500 text-sm">{errors.message}</p>
            )}
          </div>
        </div>
        <div className="flex justify-center ">
          <button
            type="submit"
            className="w-full md:mt-4 rounded-[20px] bg-[#E31E24] hover:bg-red-700 text-[#FFF] h-12 font-roboto font-medium text-2xl transition"
          >
            {t("send")}
          </button>
        </div>
        {successMessage && (
          <p className="text-green-600 mt-2 hidden">{successMessage}</p>
        )}
        {errors.general && (
          <p className="text-red-500 text-sm text-center">{errors.general}</p>
        )}
      </form>
    </>
  );
}
