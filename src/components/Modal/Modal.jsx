import ReactDOM from "react-dom";

export default function Modal({ message, onClose }) {
  return ReactDOM.createPortal(
    <section className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 max-w-md w-full shadow-lg text-center">
        <p className="text-lg font-medium text-gray-800">{message}</p>
        <button
          onClick={onClose}
          className="mt-4 px-2 bg-green-500 text-white rounded hover:bg-red-700 transition"
        >
          OK
        </button>
      </div>
    </section>,
    document.body
  );
}
