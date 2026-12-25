import { defineField, defineType } from "sanity";
import { ColorInput } from "../../components/ColorInput";
import { turkishSlugify } from "../../lib/slugify";

export const shadeType = defineType({
  name: "shade",
  title: "Abajur / Cam Rengi",
  type: "document",
  fields: [
    defineField({ name: "name", title: "Ad", type: "string", validation: (Rule) => Rule.required() }),
    defineField({
      name: "slug",
      title: "Anahtar",
      type: "slug",
      options: { source: "name", slugify: turkishSlugify },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "material",
      title: "Malzeme",
      type: "string",
      options: {
        list: [
          { title: "Kumaş abajur", value: "kumas" },
          { title: "Cam", value: "cam" },
          { title: "Seramik", value: "seramik" },
        ],
        layout: "radio",
      },
      initialValue: "kumas",
      validation: (Rule) => Rule.required(),
    }),
    defineField({ name: "hex", title: "Swatch Rengi", type: "string", components: { input: ColorInput }, initialValue: "#d8d3b3" }),
    defineField({ name: "order", title: "Sıra", type: "number", initialValue: 0 }),
  ],
  orderings: [{ title: "Sıra", name: "order", by: [{ field: "order", direction: "asc" }] }],
  // fabric, glass and ceramic have colours of the same name
  preview: { select: { title: "name", subtitle: "material" } },
});
