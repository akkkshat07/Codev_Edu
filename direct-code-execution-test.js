const { executeCodeSafely } = require('./services/codeExecutionService');

// Test function
async function testCodeExecution() {
  try {
    console.log('Testing code execution directly...');
    
    // JavaScript test
    console.log('\n--- Testing JavaScript Execution ---');
    const jsCode = 'console.log("Hello from JavaScript!");';
    console.log('Code:', jsCode);
    const jsResult = await executeCodeSafely(jsCode, 'javascript');
    console.log('Result:', jsResult);
    
    // Python test
    console.log('\n--- Testing Python Execution ---');
    const pyCode = 'print("Hello from Python!")';
    console.log('Code:', pyCode);
    const pyResult = await executeCodeSafely(pyCode, 'python');
    console.log('Result:', pyResult);
    
    // Java test
    console.log('\n--- Testing Java Execution ---');
    const javaCode = `
public class HelloWorld {
    public static void main(String[] args) {
        System.out.println("Hello from Java!");
    }
}`;
    console.log('Code:', javaCode);
    const javaResult = await executeCodeSafely(javaCode, 'java');
    console.log('Result:', javaResult);
    
    console.log('\nAll tests completed successfully!');
  } catch (error) {
    console.error('\nTest failed with error:', error);
  }
}

// Run the tests
testCodeExecution();