import { CodegenResult, CompilerOptions, NodeTransform, RootNode } from "@vue/compiler-dom";
export interface SSRCompilerOptions extends CompilerOptions {
  uniTextSlots?: boolean;
  preNodeTransforms?: NodeTransform[];
}
export declare function compile(source: string | RootNode, options?: SSRCompilerOptions): CodegenResult;
