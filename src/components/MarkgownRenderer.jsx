import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function MarkdownRenderer({ children }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        h2: (props) => (
          <h2 className="text-center text-xl my-4 font-medium" {...props} />
        ),
        li: ({ children, ...props }) => (
          <li className="text-sm my-0" {...props}>
            {children}
          </li>
        ),
        p: ({ children, ...props }) => (
          <p className="text-sm my-0" {...props}>
            {children}
          </p>
        ),
        ol: ({ children, ...props }) => (
          <ol className="mb-0" {...props}>
            {children}
          </ol>
        ),
        ul: ({ children, ...props }) => (
          <ul className="mt-0" {...props}>
            {children}
          </ul>
        ),
      }}
    >
      {children}
    </ReactMarkdown>
  );
}
