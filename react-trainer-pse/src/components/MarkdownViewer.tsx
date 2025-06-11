import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github.css";
import "../assets/styles/Markdown.css";

interface Props {
  markdown: string;
}

export default function MarkdownViewer({ markdown }: Props) {
  return (
    <div className="prose prose-lg max-w-none dark:prose-invert markdown-content">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        children={markdown}
      />
    </div>
  );
}
