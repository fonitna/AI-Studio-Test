import React from 'react';
import { Globe, ExternalLink } from 'lucide-react';
import { WebSource } from '../types';

interface SourceCardProps {
  source: WebSource;
  index: number;
}

const SourceCard: React.FC<SourceCardProps> = ({ source, index }) => {
  // Simple logic to extract domain for display
  let domain = 'web';
  try {
    domain = new URL(source.uri).hostname.replace('www.', '');
  } catch (e) {
    domain = 'Source';
  }

  return (
    <a
      href={source.uri}
      target="_blank"
      rel="noopener noreferrer"
      className="flex-shrink-0 w-48 p-3 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow cursor-pointer flex flex-col justify-between group"
    >
      <div className="mb-2">
        <div className="text-xs text-gray-500 font-medium flex items-center gap-1 mb-1 truncate">
           <div className="w-4 h-4 bg-gray-100 rounded-full flex items-center justify-center text-[10px]">
             {index + 1}
           </div>
           <span className="truncate">{domain}</span>
        </div>
        <h4 className="text-sm font-medium text-gray-800 line-clamp-2 leading-tight group-hover:text-blue-600">
          {source.title}
        </h4>
      </div>
      <div className="flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
        <ExternalLink size={12} className="text-gray-400" />
      </div>
    </a>
  );
};

export default SourceCard;
