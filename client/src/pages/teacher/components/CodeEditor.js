import React, { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

const CodeEditor = ({ code, language, readOnly = false, annotations = [], onAddAnnotation }) => {
  const [selectedLine, setSelectedLine] = useState(null);
  const [annotationComment, setAnnotationComment] = useState('');
  const [annotationType, setAnnotationType] = useState('suggestion');
  
  const codeLines = code.split('\n');
  
  const handleLineClick = (lineNumber) => {
    if (readOnly) {
      setSelectedLine(lineNumber);
    }
  };
  
  const handleAddAnnotation = () => {
    if (selectedLine && annotationComment.trim()) {
      onAddAnnotation(selectedLine, annotationComment, annotationType);
      setAnnotationComment('');
      setSelectedLine(null);
    }
  };
  
  const getAnnotationsForLine = (lineNumber) => {
    return annotations.filter(annotation => annotation.lineNumber === lineNumber);
  };
  
  return (
    <div className="border rounded-lg overflow-hidden">
      <div className="flex bg-gray-800 text-white px-4 py-2 justify-between items-center">
        <span className="text-sm font-mono">{language}</span>
        <span className="text-xs">{codeLines.length} lines</span>
      </div>
      
      <div className="relative bg-gray-900 text-white overflow-auto">
        <div className="flex">
          {/* Line numbers */}
          <div className="user-select-none bg-gray-800 text-gray-500 py-1 pr-2">
            {codeLines.map((_, index) => (
              <div
                key={index}
                className={`text-right px-4 py-px cursor-pointer hover:bg-gray-700 hover:text-white ${
                  selectedLine === index + 1 ? 'bg-blue-800 text-white' : ''
                } ${getAnnotationsForLine(index + 1).length > 0 ? 'border-l-2 border-yellow-400' : ''}`}
                onClick={() => handleLineClick(index + 1)}
              >
                {index + 1}
              </div>
            ))}
          </div>
          
          {/* Code content */}
          <SyntaxHighlighter
            language={language}
            style={vscDarkPlus}
            showLineNumbers={false}
            wrapLines={true}
            customStyle={{
              margin: 0,
              padding: '0.5rem 1rem',
              background: 'transparent',
              fontFamily: 'Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
              fontSize: '0.875rem',
              width: '100%'
            }}
          >
            {code}
          </SyntaxHighlighter>
        </div>
      </div>
      
      {/* Annotation form */}
      {selectedLine && readOnly && (
        <div className="p-4 bg-gray-100 border-t">
          <h3 className="font-medium text-gray-700 mb-2">Add annotation for line {selectedLine}</h3>
          <div className="flex items-center mb-2">
            <select
              value={annotationType}
              onChange={(e) => setAnnotationType(e.target.value)}
              className="mr-2 py-1 px-2 border border-gray-300 rounded text-sm"
            >
              <option value="suggestion">Suggestion</option>
              <option value="issue">Issue</option>
              <option value="praise">Praise</option>
              <option value="question">Question</option>
            </select>
            <input
              type="text"
              value={annotationComment}
              onChange={(e) => setAnnotationComment(e.target.value)}
              placeholder="Add your comment here..."
              className="flex-grow py-1 px-2 border border-gray-300 rounded"
            />
            <button
              onClick={handleAddAnnotation}
              disabled={!annotationComment.trim()}
              className="ml-2 px-3 py-1 bg-blue-600 text-white rounded text-sm disabled:bg-blue-300"
            >
              Add
            </button>
            <button
              onClick={() => setSelectedLine(null)}
              className="ml-2 px-3 py-1 bg-gray-500 text-white rounded text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CodeEditor;