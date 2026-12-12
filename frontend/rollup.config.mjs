import resolve from "@rollup/plugin-node-resolve";
import typescript from "@rollup/plugin-typescript";
import terser from "@rollup/plugin-terser";

export default {
  input: "src/card.ts",
  output: {
    file: "../custom_components/dine_out_planner/frontend/dine-out-planner-card.js",
    format: "es",
    inlineDynamicImports: true,
  },
  plugins: [resolve(), typescript({ tsconfig: "./tsconfig.json" }), terser({ format: { comments: false } })],
};
