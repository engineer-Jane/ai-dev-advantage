/** Next 会按顺序查找 postcss.config.js / .mjs / .cjs；使用 .js 兼容性最好 */
module.exports = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};
