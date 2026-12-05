import type { DocumentActionComponent, DocumentActionsContext, NewDocumentOptionsContext, TemplateItem } from "sanity";

export const singletonPlugin = (types: string[]) => ({
  name: "singletonPlugin",
  document: {
    newDocumentOptions: (prev: TemplateItem[], { creationContext }: NewDocumentOptionsContext) => {
      if (creationContext.type === "global") {
        return prev.filter((templateItem) => !types.includes(templateItem.templateId));
      }
      return prev;
    },
    actions: (prev: DocumentActionComponent[], { schemaType }: DocumentActionsContext) => {
      if (types.includes(schemaType)) {
        return prev.filter(({ action }) => action !== "duplicate" && action !== "delete");
      }
      return prev;
    },
  },
});
