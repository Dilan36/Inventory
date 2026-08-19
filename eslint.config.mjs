import nextConfig from "eslint-config-next";

const eslintConfig = [
  { ignores: [".next/**", ".open-next/**", ".wrangler/**", "node_modules/**"] },
  ...nextConfig,
];

export default eslintConfig;
