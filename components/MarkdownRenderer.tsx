import React from 'react';

interface MarkdownRendererProps {
  content: string;
}

// A simple parser to handle basic markdown without heavy dependencies
// Supports: Bold, Code Blocks, Lists, Links
const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="text-gray-800 leading-relaxed space-y-2">
      {parts.map((part, index) => {
        if (part.startsWith('```')) {
          const match = part.match(/```(\w+)?\n([\s\S]*?)```/);
          const lang = match ? match[1] : '';
          const code = match ? match[2] : part.slice(3, -3);
          return (
            <div key={index} className="bg-gray-900 text-gray-100 p-4 rounded-md overflow-x-auto my-2 text-sm font-mono">
              {lang && <div className="text-xs text-gray-400 mb-1 uppercase">{lang}</div>}
              <pre>{code}</pre>
            </div>
          );
        }

        // Process inline markdown for non-code blocks
        const lines = part.split('\n');
        return (
          <div key={index}>
            {lines.map((line, lineIdx) => {
              if (line.trim() === '') return <div key={lineIdx} className="h-2"></div>;
              
              // Lists
              if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
                return (
                  <div key={lineIdx} className="flex ml-4 mb-1">
                    <span className="mr-2">•</span>
                    <span>{parseInline(line.trim().substring(2))}</span>
                  </div>
                );
              }
              // Numbered Lists
              if (/^\d+\.\s/.test(line.trim())) {
                 const content = line.trim().replace(/^\d+\.\s/, '');
                 return (
                    <div key={lineIdx} className="flex ml-4 mb-1">
                      <span className="mr-2 font-bold text-xs pt-1">{line.trim().match(/^\d+/)?.[0]}.</span>
                      <span>{parseInline(content)}</span>
                    </div>
                 );
              }

              return <p key={lineIdx} className="mb-1">{parseInline(line)}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
};

const parseInline = (text: string) => {
  // Bold
  const boldParts = text.split(/(\*\*.*?\*\*)/g);
  return boldParts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>;
    }
    // Links [Text](url)
    const linkParts = part.split(/(\[.*?\]\(.*?\))/g);
    return linkParts.map((subPart, j) => {
      const linkMatch = subPart.match(/\[(.*?)\]\((.*?)\)/);
      if (linkMatch) {
        return (
          <a 
            key={`${i}-${j}`} 
            href={linkMatch[2]} 
            target="_blank" 
            rel="noreferrer" 
            className="text-blue-600 hover:underline"
          >
            {linkMatch[1]}
          </a>
        );
      }
      return subPart;
    });
  });
};

export default MarkdownRenderer;
