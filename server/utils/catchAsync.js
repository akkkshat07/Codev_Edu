/**
 * Catch Async wrapper to avoid try-catch blocks in controller functions
 * @param {Function} fn - The async function to wrap
 * @returns {Function} - Express middleware function with error handling
 */
module.exports = fn => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};