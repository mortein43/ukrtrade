export default function CategoryList({
  categories,
  selectedCategoryId,
  onSelectCategory,
}) {
  return (
    <ul className="w-36 flex flex-col gap-1">
      {categories.map((category) => (
        <li
          key={category.id}
          className={`cursor-pointer ${
            selectedCategoryId === category.id ? "font-semibold" : "font-normal"
          }`}
          onClick={() => onSelectCategory(category.id)}
        >
          {category.category_name}
        </li>
      ))}
    </ul>
  );
}
