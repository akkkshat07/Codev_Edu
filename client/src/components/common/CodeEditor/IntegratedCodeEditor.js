import React, { useState, useEffect } from 'react';
import { useSocket } from '../../../contexts/SocketContext';
import { sessionAPI } from '../../../services/api';
import { Play, Loader, AlertCircle, CheckCircle, XCircle, Sidebar, MessageSquare } from 'lucide-react';
import Editor from '@monaco-editor/react';
import { useTheme } from '../../../contexts/ThemeContext';
import FlexibleRightPanel from './FlexibleRightPanel';
import { installMonacoPopupFixer } from '../../../utils/monacoPopupFixer';
import { createToasts } from '../../../utils/toast'; // Import our custom toast utility
import '../../../styles/themes.css';
import './animations.css';

const IntegratedCodeEditor = ({ 
  code,
  onChange,
  language = 'javascript',
  sessionId,
  height = '100%'
}) => {
  const [isExecuting, setIsExecuting] = useState(false);
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [sessionValid, setSessionValid] = useState(false);
  const [validationChecked, setValidationChecked] = useState(false);
  const [editorRef, setEditorRef] = useState(null);
  const [showRightPanel, setShowRightPanel] = useState(false);
  const { theme } = useTheme();
  const { runTests } = useSocket();
  
  // Set the editor theme based on the current app theme
  const editorTheme = theme === 'dark' ? 'vs-dark' : 'vs';
  
  // Validate session on component mount
  useEffect(() => {
    const validateSession = async () => {
      try {
        if (!sessionId) {
          setError('No session ID provided');
          setSessionValid(false);
          setValidationChecked(true);
          return;
        }
        
        // Check if session exists
        const response = await sessionAPI.get(sessionId);
        
        if (response && response.data && response.data.success) {
          setSessionValid(true);
          setError('');
        } else {
          setSessionValid(false);
          setError('Invalid session or no permission to access');
        }
      } catch (err) {
        setSessionValid(false);
        setError(`Session validation error: ${err.response?.data?.message || err.message}`);
      } finally {
        setValidationChecked(true);
      }
    };

    validateSession();
  }, [sessionId]);

  // Function to handle editor mounting
  const handleEditorDidMount = (editor, monaco) => {
    setEditorRef(editor);
    
    // Install the Monaco popup fixer for dark mode
    if (theme === 'dark') {
      installMonacoPopupFixer();
    }
    
    // Add additional editor configuration here if needed
    monaco.editor.defineTheme('codev-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '6A9955' },
        { token: 'string', foreground: 'CE9178' },
        { token: 'keyword', foreground: '569CD6', fontStyle: 'bold' },
        { token: 'number', foreground: 'B5CEA8' },
        { token: 'operator', foreground: 'D4D4D4' }
      ],
      colors: {
        'editor.background': '#1a1a1a',
        'editor.foreground': '#ffffff',
        
        // Widget styling - using higher contrast values
        'editorWidget.background': '#2d2d2d',
        'editorWidget.foreground': '#ffffff',
        'editorWidget.border': '#505050',
        
        // Suggest widget (autocomplete dropdown)
        'editorSuggestWidget.background': '#2d2d2d',
        'editorSuggestWidget.border': '#505050',
        'editorSuggestWidget.foreground': '#ffffff',
        'editorSuggestWidget.highlightForeground': '#18A0FB',
        'editorSuggestWidget.selectedBackground': '#3a3a3a',
        
        // Hover widget (tooltips)
        'editorHoverWidget.background': '#2d2d2d',
        'editorHoverWidget.border': '#505050',
        'editorHoverWidget.foreground': '#ffffff',
        'editorHoverWidget.statusBarBackground': '#333333',
        
        // Parameter hints
        'editorParameterHints.background': '#2d2d2d',
        'editorParameterHints.border': '#505050',
        'editorParameterHints.foreground': '#ffffff',
        
        // List styling - ensure high contrast
        'list.activeSelectionBackground': '#3a3a3a',
        'list.activeSelectionForeground': '#ffffff',
        'list.hoverBackground': '#333333',
        'list.hoverForeground': '#ffffff',
        'list.focusBackground': '#3a3a3a',
        'list.focusForeground': '#ffffff',
        'list.inactiveSelectionBackground': '#333333',
        'list.inactiveSelectionForeground': '#ffffff',
        
        // Dropdown control
        'dropdown.background': '#2d2d2d',
        'dropdown.foreground': '#ffffff',
        'dropdown.border': '#505050',
        
        // Input control
        'input.background': '#2d2d2d',
        'input.foreground': '#ffffff',
        'input.border': '#505050',
        'inputOption.activeBorder': '#3a3a3a'
      }
    });
    
    monaco.editor.defineTheme('codev-light', {
      base: 'vs',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#ffffff',
      }
    });
    
    monaco.editor.setTheme(theme === 'dark' ? 'codev-dark' : 'codev-light');
  };
  
  // Update editor theme when app theme changes
  useEffect(() => {
    if (editorRef) {
      const monaco = window.monaco;
      if (monaco) {
        monaco.editor.setTheme(theme === 'dark' ? 'codev-dark' : 'codev-light');
        
        // Inject custom styling for Monaco editor widgets directly
        if (theme === 'dark') {
          // Install the Monaco popup fixer for dark mode
          installMonacoPopupFixer();
          
          // Create or update the style element for Monaco popups with more aggressive styling
          let styleElement = document.getElementById('monaco-popup-fixes');
          if (!styleElement) {
            styleElement = document.createElement('style');
            styleElement.id = 'monaco-popup-fixes';
            document.head.appendChild(styleElement);
          }
          
          // Extremely aggressive style overrides for Monaco popups
          styleElement.textContent = `
            /* Basic widget styling */
            .monaco-editor .suggest-widget,
            .monaco-editor .monaco-hover,
            .monaco-editor .parameter-hints-widget,
            .monaco-editor .find-widget,
            .monaco-editor .context-view,
            .monaco-editor-hover,
            .monaco-hover,
            .monaco-list,
            .monaco-editor .peekview-widget {
              background-color: #2d2d2d !important;
              color: #ffffff !important;
              border: 1px solid #505050 !important;
              box-shadow: 0 2px 8px rgba(0, 0, 0, 0.5) !important;
            }
            
            /* All text elements inside widgets */
            .monaco-editor .suggest-widget *,
            .monaco-editor .monaco-hover *,
            .monaco-editor .parameter-hints-widget *,
            .monaco-editor .find-widget *,
            .monaco-editor .context-view *,
            .monaco-editor .peekview-widget * {
              color: #ffffff !important;
            }
            
            /* List row styling */
            .monaco-list-row {
              background-color: transparent !important;
              color: #ffffff !important;
            }
            
            .monaco-list-row.focused,
            .monaco-list-row.selected,
            .monaco-list-row:hover {
              background-color: #3a3a3a !important;
              color: #ffffff !important;
            }
            
            /* Input fields inside widgets */
            .monaco-editor .find-widget input {
              background-color: #2d2d2d !important;
              color: #ffffff !important;
              border: 1px solid #505050 !important;
            }
            
            /* Ensure icons are visible */
            .monaco-editor .codicon {
              color: #ffffff !important;
            }
          `;
          
          // Apply a mutation observer to catch any dynamically added Monaco widgets
          // and force their styling
          if (!window.monacoMutationObserver) {
            window.monacoMutationObserver = new MutationObserver((mutations) => {
              const stylePopups = () => {
                document.querySelectorAll('.monaco-editor .suggest-widget, .monaco-editor .monaco-hover, .monaco-editor .parameter-hints-widget, .monaco-editor-hover')
                  .forEach(popup => {
                    popup.style.backgroundColor = '#2d2d2d';
                    popup.style.color = '#ffffff';
                    popup.style.border = '1px solid #505050';
                    
                    Array.from(popup.querySelectorAll('*')).forEach(el => {
                      el.style.color = '#ffffff';
                    });
                  });
              };
              
              setTimeout(stylePopups, 0);
            });
            
            window.monacoMutationObserver.observe(document.body, {
              childList: true,
              subtree: true
            });
          }
        } else {
          // Remove the custom style element if we're in light mode
          const styleElement = document.getElementById('monaco-popup-fixes');
          if (styleElement) {
            styleElement.remove();
          }
          
          // Disconnect mutation observer in light mode
          if (window.monacoMutationObserver) {
            window.monacoMutationObserver.disconnect();
            window.monacoMutationObserver = null;
          }
        }
      }
    }
  }, [theme, editorRef]);

  // Function to execute code
  const executeCode = async () => {
    if (!sessionValid) {
      createToasts.error('Cannot execute code: Invalid session');
      setError('Invalid session. Please refresh the page or contact support.');
      return;
    }

    if (!code || !code.trim()) {
      createToasts.error('Cannot execute empty code');
      return;
    }

    try {
      setIsExecuting(true);
      setError('');
      setOutput('Executing code...');
      
      // Use the code as-is without adding additional log statements
      const codeToExecute = code.trim();
      
      // Prepare the request data
      const requestData = { 
        code: codeToExecute,
        language: language || 'javascript'
      };
      
      // Execute the code via API
      const response = await sessionAPI.executeCode(sessionId, requestData);
      
      // Process the result
      if (!response || !response.data) {
        throw new Error('Invalid response from server');
      }
      
      const result = response.data.data;
      
      if (result && result.error) {
        const simplifiedError = parseErrorMessage(result.error);
        setError(simplifiedError);
        setOutput('');
        createToasts.error('Execution failed');
      } else if (result && result.output !== undefined) {
        setOutput(result.output || 'No output');
        createToasts.success('Code executed successfully');
      } else {
        setError('Unexpected response format from server');
        setOutput('');
        createToasts.error('Error processing server response');
      }
    } catch (error) {
      const rawErrorMessage = error.response?.data?.message || error.message || 'An error occurred during execution';
      const simplifiedError = parseErrorMessage(rawErrorMessage);
      setError(simplifiedError);
      setOutput('');
      createToasts.error('Execution failed');
    } finally {
      setIsExecuting(false);
    }
  };

  // Parse error messages to make them more user-friendly
  const parseErrorMessage = (error) => {
    if (!error) return 'Unknown error occurred';
    
    // Check if it's a syntax error from Node.js
    const syntaxErrorMatch = error.match(/SyntaxError:\s*(.*?)(?:\n|$)/);
    const referenceErrorMatch = error.match(/ReferenceError:\s*(.*?)(?:\n|$)/);
    const typeErrorMatch = error.match(/TypeError:\s*(.*?)(?:\n|$)/);
    
    // Extract line number if available
    const lineMatch = error.match(/\.js:(\d+)/);
    const line = lineMatch ? parseInt(lineMatch[1]) : null;
    
    // Check for specific common errors
    if (syntaxErrorMatch) {
      const errorDescription = syntaxErrorMatch[1];
      const lineInfo = line ? `on line ${line}` : '';
      return `Syntax Error ${lineInfo}: ${errorDescription}`;
    } 
    
    if (referenceErrorMatch) {
      const errorDescription = referenceErrorMatch[1];
      return `Reference Error: ${errorDescription}`;
    }
    
    if (typeErrorMatch) {
      const errorDescription = typeErrorMatch[1];
      return `Type Error: ${errorDescription}`;
    }
    
    // Handle unclosed brackets/parentheses
    if (error.includes('missing )')) {
      return 'Syntax Error: Missing closing parenthesis )';
    }
    
    if (error.includes('missing }')) {
      return 'Syntax Error: Missing closing curly brace }';
    }
    
    if (error.includes('missing ]')) {
      return 'Syntax Error: Missing closing square bracket ]';
    }
    
    // If we can't specifically parse it, return a cleaned up version
    if (error.includes('SyntaxError') || error.includes('ReferenceError') || error.includes('TypeError')) {
      // Extract just the first line of the error
      const firstLine = error.split('\n')[0];
      if (firstLine && firstLine.length > 10) {
        return firstLine;
      }
    }
    
    // Fallback to a generic error message with the raw error hidden
    return `Code execution error. Please check your syntax.`;
  };

  // Toggle right panel
  const toggleRightPanel = () => {
    setShowRightPanel(!showRightPanel);
  };
  
  return (
    <div className={`leetcode-style-editor h-full w-full flex flex-col ${theme === 'dark' ? 'dark' : 'light'}`}>
      <div className="flex-1 flex w-full">
        {/* Left Panel - Code Editor */}
        <div className={`${showRightPanel ? 'w-[33%]' : 'w-1/2'} border-r border-gray-300 dark:border-gray-700 overflow-hidden transition-all duration-300`}>
          <div className="h-full flex flex-col">
            <div className="bg-blue-700 dark:bg-gray-800 text-white text-sm py-2 px-3 flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-3 h-3 rounded-full bg-blue-300 dark:bg-blue-400 mr-2"></div>
                {language.toUpperCase()} Editor
              </div>
              <button
                onClick={executeCode}
                disabled={isExecuting}
                className="flex items-center bg-blue-500 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700 text-white px-3 py-1 rounded text-sm transition-colors duration-200"
              >
                {isExecuting ? 
                  <Loader className="w-4 h-4 mr-1 animate-spin" /> : 
                  <Play className="w-4 h-4 mr-1" />
                }
                Run Code
              </button>
            </div>
            <div className="flex-1 overflow-hidden">
              <Editor
                height="100%"
                language={language}
                value={code}
                onChange={onChange}
                theme={editorTheme}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  wordWrap: 'on',
                  automaticLayout: true,
                  scrollBeyondLastLine: false
                }}
                onMount={handleEditorDidMount}
              />
            </div>
          </div>
        </div>
        
        {/* Right Side Container - dynamically split between Output and Help panel */}
        <div className={`${showRightPanel ? 'w-[67%]' : 'w-1/2'} flex`}>
          {/* Output Panel */}
          <div className={`${showRightPanel ? 'w-1/4' : 'w-full'} overflow-hidden transition-all duration-300`}>
            <div className="h-full flex flex-col">
              <div className="bg-blue-700 dark:bg-gray-800 text-white text-sm py-2 px-3 flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-3 h-3 rounded-full bg-blue-300 mr-2"></div>
                  {isExecuting ? 'Executing...' : 'Output'}
                </div>
                <button
                  onClick={toggleRightPanel}
                  className="flex items-center bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700 text-white px-3 py-1 rounded text-sm transition-colors duration-200"
                >
                  <MessageSquare size={16} className="mr-1" />
                  {showRightPanel ? 'Hide Help' : 'Show Help'}
                </button>
              </div>
              <div className="flex-1 p-4 bg-gray-900 dark:bg-gray-900 text-white font-mono text-sm overflow-auto">
                {isExecuting ? 
                  <div className="text-blue-400 flex items-center">
                    <Loader size={18} className="mr-2 animate-spin" />
                    Executing code... Please wait.
                  </div>
                 : error ? 
                  <div className="text-red-400 animate-fade-in">
                    <div className="p-3 bg-red-900/20 border border-red-500/50 rounded-md">
                      <div className="font-bold mb-2 flex items-center">
                        <XCircle size={16} className="mr-2" />
                        Error Detected
                      </div>
                      <div className="text-lg font-mono">{error}</div>
                    </div>
                    <div className="mt-4 text-sm text-blue-400">
                      <p>Try checking for:</p>
                      <ul className="list-disc pl-5 mt-1 space-y-1">
                        <li>Missing closing brackets or quotes</li>
                        <li>Incorrect variable names</li>
                        <li>Proper function declarations</li>
                      </ul>
                    </div>
                  </div>
                 : output ? 
                  <pre className="whitespace-pre-wrap animate-fade-in">{output}</pre>
                 : 
                  <div className="text-blue-400 italic flex items-center justify-center h-full">
                    <span>Run your code to see output here</span>
                  </div>
                }
              </div>
            </div>
          </div>
          
          {/* Help Panel */}
          {showRightPanel && (
            <div className="w-3/4 h-full bg-blue-50 dark:bg-gray-800 overflow-hidden border-l border-gray-300 dark:border-gray-700">
              <FlexibleRightPanel 
                onClose={toggleRightPanel} 
                code={code}
                language={language}
                sessionId={sessionId}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default IntegratedCodeEditor;