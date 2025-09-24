import React, { useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { useSocket } from '../../../contexts/SocketContext';

const CodeEditor = ({
  code,
  onChange,
  language,
  readOnly = false,
  sessionId = null,
  theme = 'vs-dark',
  height = '70vh',
  autoFocus = true
}) => {
  const editorRef = useRef(null);
  const { socket, sendCodeChange, addEventListener, removeEventListener } = useSocket();
  
  // Handle editor mounting
  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;
    if (autoFocus) {
      editor.focus();
    }
    
    // Add additional editor configuration here if needed
    monaco.editor.defineTheme('codev-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#1a1b26',
      }
    });
    
    monaco.editor.setTheme('codev-dark');
  };

  // Send code changes to the server for realtime updates
  const handleEditorChange = (value) => {
    if (onChange) {
      onChange(value);
    }
    
    if (sessionId) {
      // Throttle the emission of code changes to avoid overwhelming the server
      // Only send significant changes after a small delay
      clearTimeout(editorRef.current.changeTimeout);
      editorRef.current.changeTimeout = setTimeout(() => {
        sendCodeChange({
          sessionId,
          code: value,
          timestamp: Date.now()
        });
      }, 500); // 500ms debounce
    }
  };

  // Listen for remote code changes
  useEffect(() => {
    if (!sessionId || readOnly) return;
    
    const handleRemoteCodeChange = (data) => {
      // Only update if it's a change from someone else for this session
      if (data.sessionId === sessionId && data.senderId !== socket?.id) {
        // Update without triggering local change event
        if (editorRef.current) {
          const model = editorRef.current.getModel();
          if (model) {
            // Preserve cursor position when possible
            const position = editorRef.current.getPosition();
            model.setValue(data.code);
            if (position) {
              editorRef.current.setPosition(position);
            }
          }
        }
      }
    };
    
    addEventListener('code-change', handleRemoteCodeChange);
    
    return () => {
      removeEventListener('code-change', handleRemoteCodeChange);
    };
  }, [sessionId, readOnly, socket, addEventListener, removeEventListener]);
  
  // Set up language support
  const getLanguage = () => {
    switch (language) {
      case 'javascript':
        return 'javascript';
      case 'python':
        return 'python';
      case 'java':
        return 'java';
      case 'cpp':
        return 'cpp';
      case 'c':
        return 'c';
      case 'html':
        return 'html';
      case 'css':
        return 'css';
      default:
        return 'plaintext';
    }
  };
  
  return (
    <div className="border rounded-md overflow-hidden">
      <div className="bg-gray-800 text-white text-xs p-2 flex justify-between items-center">
        <div className="font-mono">{language.toUpperCase()}</div>
        <div className="text-gray-400">
          {readOnly ? 'Read-only Mode' : 'Editing Mode'}
        </div>
      </div>
      
      <Editor
        height={height}
        language={getLanguage()}
        value={code}
        theme={theme}
        onChange={handleEditorChange}
        onMount={handleEditorDidMount}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          wordWrap: 'on',
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 2,
          readOnly: readOnly,
          lineNumbers: 'on',
          folding: true,
          renderLineHighlight: 'all',
        }}
      />
    </div>
  );
};

export default CodeEditor;