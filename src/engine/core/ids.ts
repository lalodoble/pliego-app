import { nanoid } from "nanoid";

export type DocumentId = string & { readonly __brand: "DocumentId" };
export type PageId = string & { readonly __brand: "PageId" };
export type MasterId = string & { readonly __brand: "MasterId" };
export type SectionId = string & { readonly __brand: "SectionId" };
export type LayerId = string & { readonly __brand: "LayerId" };
export type ObjectId = string & { readonly __brand: "ObjectId" };
export type StyleId = string & { readonly __brand: "StyleId" };
export type SwatchId = string & { readonly __brand: "SwatchId" };
export type AssetId = string & { readonly __brand: "AssetId" };
export type VariableId = string & { readonly __brand: "VariableId" };
export type ComponentId = string & { readonly __brand: "ComponentId" };

export function createId<T extends string>(): T {
  return nanoid(12) as T;
}
