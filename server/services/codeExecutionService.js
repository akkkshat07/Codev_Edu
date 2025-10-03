const { spawn } = require('child_process');
const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const os = require('os');

/**
 * Execute code safely in a separate process
 * @param {string} code - The code to execute
 * @param {string} language - The programming language
 * @param {string} input - Optional input for the program
 * @param {number} timeout - Execution timeout in milliseconds
 * @returns {Promise<{output: string, error: string, executionTime: number}>}
 */
const executeCodeSafely = async (code, language, input = '', timeout = 5000) => {
  const startTime = Date.now();
  // Use OS temp directory for local development, /app/temp for Docker
  
  // Validate inputs
  if (!code || typeof code !== 'string' || code.trim().length === 0) {
    return {
      output: '',
      error: 'No code provided for execution',
      executionTime: 0
    };
  }
  
  if (!language || typeof language !== 'string') {
    return {
      output: '',
      error: 'No programming language specified',
      executionTime: 0
    };
  }
  
  // Use OS temp directory for local development, /app/temp for Docker
  const tempDir = process.env.NODE_ENV === 'production' 
    ? path.join('/app', 'temp')
    : path.join(os.tmpdir(), 'codev-edu-temp');
  
  // Create temp directory if it doesn't exist
  try {
    await fs.mkdir(tempDir, { recursive: true });
    // Log the directory being used
    console.log(`🗂️ Using temp directory: ${tempDir}`);
  } catch (error) {
    console.error('Error creating temp directory:', error);
  }
  
  const fileId = uuidv4();
  let command, args, filePath, cleanup;
  // Normalize language aliases
  const lang = (language || '').toLowerCase();
  
  try {
    switch (lang) {
      case 'javascript':
      case 'js':
      case 'node':
        filePath = path.join(tempDir, `${fileId}.js`);
        await fs.writeFile(filePath, code);
        command = 'node';
        args = [filePath];
        cleanup = async () => await fs.unlink(filePath);
        break;
        
      case 'python':
      case 'py':
      case 'python3':
        filePath = path.join(tempDir, `${fileId}.py`);
        await fs.writeFile(filePath, code);
        // Alpine installs python3 binary only by default
        command = 'python3';
        args = [filePath];
        cleanup = async () => await fs.unlink(filePath);
        break;
        
      case 'java':
        // For Java, we need to create a class with the same name as the file
        // Extract class name or use a default
        const className = extractClassName(code) || 'Main';
        filePath = path.join(tempDir, `${className}.java`);
        await fs.writeFile(filePath, code);
        
        // First compile
        const compileResult = await compileJava(filePath);
        if (compileResult.error) {
          throw new Error(compileResult.error);
        }
        
        command = 'java';
        args = ['-cp', tempDir, className];
        cleanup = async () => {
          try {
            await fs.unlink(filePath);
            await fs.unlink(path.join(tempDir, `${className}.class`));
          } catch (err) {
            console.error('Error cleaning up Java files:', err);
          }
        };
        break;

      case 'cpp':
      case 'c++':
      case 'cxx':
        filePath = path.join(tempDir, `${fileId}.cpp`);
        const executablePath = path.join(tempDir, `${fileId}`);
        await fs.writeFile(filePath, code);
        
        // First compile
        const cppCompileResult = await compileCpp(filePath, executablePath);
        if (cppCompileResult.error) {
          throw new Error(cppCompileResult.error);
        }
        
        command = executablePath;
        args = [];
        cleanup = async () => {
          try {
            await fs.unlink(filePath);
            await fs.unlink(executablePath);
          } catch (err) {
            console.error('Error cleaning up C++ files:', err);
          }
        };
        break;
        
      default:
        throw new Error(`Unsupported language: ${language}. Supported: javascript, python, java, cpp`);
    }
    
    // Execute the code
    console.log(`🚀 Executing command: ${command} ${args.join(' ')}`);
    const { output, error } = await runProcess(command, args, input, timeout);
    const executionTime = Date.now() - startTime;
    
    // Log execution results
    console.log(`✅ Execution completed in ${executionTime}ms`);
    console.log(`📤 Output length: ${output?.length || 0} chars`);
    if (error) {
      console.log(`❌ Error: ${error}`);
    }
    
    // Clean up temporary files
    if (cleanup) {
      await cleanup().catch(err => console.error('Cleanup error:', err));
    }
    
    return {
      output,
      error,
      executionTime
    };
  } catch (error) {
    console.error('Code execution error:', error);
    
    // Attempt to clean up on error
    if (cleanup) {
      await cleanup().catch(err => console.error('Cleanup error:', err));
    }
    
    return {
      output: '',
      error: error.message || 'Execution failed',
      executionTime: Date.now() - startTime
    };
  }
};

/**
 * Extract class name from Java code
 * @param {string} code - Java code
 * @returns {string|null} - Extracted class name or null if not found
 */
const extractClassName = (code) => {
  const classMatch = code.match(/public\s+class\s+(\w+)/);
  return classMatch ? classMatch[1] : null;
};

/**
 * Compile Java code
 * @param {string} filePath - Path to Java file
 * @returns {Promise<{output: string, error: string}>}
 */
const compileJava = async (filePath) => {
  return await runProcess('javac', [filePath], '', 10000);
};

/**
 * Compile C++ code
 * @param {string} filePath - Path to C++ file
 * @param {string} executablePath - Path for the compiled executable
 * @returns {Promise<{output: string, error: string}>}
 */
const compileCpp = async (filePath, executablePath) => {
  return await runProcess('g++', ['-o', executablePath, filePath], '', 10000);
};

/**
 * Run a process with specified command and arguments
 * @param {string} command - Command to run
 * @param {string[]} args - Arguments for the command
 * @param {string} input - Input to provide to the process
 * @param {number} timeout - Execution timeout in milliseconds
 * @returns {Promise<{output: string, error: string}>}
 */
const runProcess = (command, args, input = '', timeout = 5000) => {
  return new Promise((resolve) => {
    let output = '';
    let error = '';
    let timeoutId;
    
    try {
      const process = spawn(command, args);
      
      // Set up timeout
      timeoutId = setTimeout(() => {
        process.kill();
        error = 'Execution timed out';
        resolve({ output, error });
      }, timeout);
      
      // Provide input if needed
      if (input) {
        process.stdin.write(input);
        process.stdin.end();
      }
      
      // Collect output
      process.stdout.on('data', (data) => {
        output += data.toString();
      });
      
      // Collect errors
      process.stderr.on('data', (data) => {
        error += data.toString();
      });
      
      // Handle process completion
      process.on('close', (code) => {
        clearTimeout(timeoutId);
        if (code !== 0 && !error) {
          error = `Process exited with code ${code}`;
        }
        resolve({ output, error });
      });
      
      // Handle process errors
      process.on('error', (err) => {
        clearTimeout(timeoutId);
        error = err.message || 'Process execution failed';
        resolve({ output, error });
      });
    } catch (err) {
      clearTimeout(timeoutId);
      error = err.message || 'Failed to spawn process';
      resolve({ output, error });
    }
  });
};

module.exports = { executeCodeSafely };