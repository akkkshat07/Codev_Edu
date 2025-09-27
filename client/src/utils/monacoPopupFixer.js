// This file contains a script to forcefully apply dark mode styling to Monaco editor popups
// by observing DOM mutations and applying styles as soon as Monaco creates popup elements

// Create a script to monitor DOM changes and fix Monaco popups as they appear
export function installMonacoPopupFixer() {
  // Check if we're in dark mode first
  const isDarkMode = document.documentElement.classList.contains('dark') || 
                    localStorage.getItem('theme') === 'dark';
  
  if (!isDarkMode) return;

  // Function to apply styles to Monaco widgets
  const applyDarkModeToMonacoWidgets = () => {
    // Target all Monaco widgets
    const monacoWidgets = document.querySelectorAll(
      '.monaco-editor .suggest-widget, ' +
      '.monaco-editor .monaco-hover, ' +
      '.monaco-editor .parameter-hints-widget, ' +
      '.monaco-editor .find-widget, ' +
      '.monaco-editor .monaco-list, ' +
      '.monaco-editor .context-view, ' +
      '.monaco-editor-hover, ' +
      '.monaco-hover'
    );
    
    monacoWidgets.forEach(widget => {
      // Apply dark background to the widget
      widget.style.backgroundColor = '#2d2d2d';
      widget.style.color = '#ffffff';
      widget.style.border = '1px solid #404040';
      widget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.5)';
      
      // Make all text elements white
      const textElements = widget.querySelectorAll('div, span, p, h1, h2, h3, h4, pre, code, a');
      textElements.forEach(element => {
        element.style.color = '#ffffff';
      });
      
      // Style list rows
      const listRows = widget.querySelectorAll('.monaco-list-row');
      listRows.forEach(row => {
        // Default state
        row.style.backgroundColor = 'transparent';
        row.style.color = '#ffffff';
        
        // Add hover effect
        row.addEventListener('mouseenter', () => {
          row.style.backgroundColor = '#3a3a3a';
        });
        
        row.addEventListener('mouseleave', () => {
          if (!row.classList.contains('focused') && !row.classList.contains('selected')) {
            row.style.backgroundColor = 'transparent';
          }
        });
      });
      
      // Style selected rows
      const selectedRows = widget.querySelectorAll('.monaco-list-row.focused, .monaco-list-row.selected');
      selectedRows.forEach(row => {
        row.style.backgroundColor = '#3a3a3a';
      });
    });
  };

  // Create a MutationObserver to detect when Monaco widgets are added to the DOM
  const observer = new MutationObserver(mutations => {
    for (const mutation of mutations) {
      if (mutation.addedNodes.length > 0) {
        const hasMonacoWidgets = Array.from(mutation.addedNodes).some(node => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            // Check if the added node or any of its children is a Monaco widget
            return node.classList?.contains('monaco-editor') || 
                  node.querySelector?.('.monaco-editor') ||
                  node.classList?.contains('monaco-hover') ||
                  node.classList?.contains('suggest-widget') ||
                  node.classList?.contains('parameter-hints-widget');
          }
          return false;
        });
        
        if (hasMonacoWidgets) {
          // Apply dark mode styling
          setTimeout(applyDarkModeToMonacoWidgets, 0);
        }
      }
    }
  });
  
  // Observe the entire document
  observer.observe(document.documentElement, { 
    childList: true, 
    subtree: true 
  });
  
  // Also run once immediately in case widgets already exist
  applyDarkModeToMonacoWidgets();
  
  // Return the observer so it can be disconnected later if needed
  return observer;
}