import { z } from "zod";

const txt = (max = 300) => z.string().trim().max(max);
const cents = z.number().int().min(0).max(100000);
const id = z.string().trim().min(1).max(60).regex(/^[a-zA-Z0-9_-]+$/);
const image = z
  .string()
  .trim()
  .max(500)
  .refine((v) => (v.startsWith("/") && !v.startsWith("//")) || v.startsWith("https://"), "Image : chemin local ou URL https");

const extra = z.object({ id, label: txt(80).min(1), price: cents });
const choice = z.object({ id, label: txt(80).min(1), image: image.optional() });

export const configSchema = z.object({
  restaurant: z.object({
    name: txt(80).min(1),
    city: txt(80),
    address: txt(200),
    postalCode: txt(10),
    phone: txt(30),
    whatsapp: z.string().trim().max(20).regex(/^\d*$/, "WhatsApp : chiffres uniquement, format international (ex. 33612345678)"),
    email: z.union([z.literal(""), z.string().trim().email().max(120)]),
    snapchat: txt(60),
    hours: z.array(z.object({ day: txt(40).min(1), hours: txt(80) })).max(14),
    legal: z.object({ companyName: txt(120), siret: txt(20), publisher: txt(120), host: txt(300) }),
  }),
  ordering: z.object({ closed: z.boolean(), closedMessage: txt(300), delivery: z.boolean(), takeaway: z.boolean() }),
  categories: z.array(z.object({ id, name: txt(60).min(1), slug: id, description: txt(300), order: z.number().int() })).max(40),
  products: z
    .array(
      z.object({
        id,
        slug: id,
        name: txt(80).min(1),
        category: id,
        description: txt(600),
        ingredients: z.array(txt(80)).max(30),
        image,
        imageProvisional: z.boolean().optional(),
        price: cents.nullable(),
        priceMenu: cents.nullable().optional(),
        available: z.boolean(),
        popular: z.boolean().optional(),
        isNew: z.boolean().optional(),
        kind: z.enum(["standard", "tacos"]),
        removable: z.array(txt(80)).max(30).optional(),
        extras: z.array(extra).max(30).optional(),
      }),
    )
    .max(300),
  tacos: z.object({
    sizes: z.array(z.object({ id, label: txt(20).min(1), meats: z.number().int().min(1).max(10), price: cents })).min(1).max(6),
    meats: z.array(choice).min(1).max(30),
    garnishes: z.array(choice).max(30),
    sauces: z.array(choice).max(40),
    sauceMax: z.number().int().min(1).max(20).nullable(),
    supplements: z.array(extra).max(40),
    gratinage: cents,
    menuSupplement: cents,
  }),
  drinks: z.array(extra).max(60),
  deliveryZones: z
    .array(z.object({ id, name: txt(80).min(1), postalCodes: z.array(z.string().trim().regex(/^\d{5}$/)).max(40), fee: cents.nullable(), minimum: cents.nullable() }))
    .max(30),
  promotions: z.array(z.object({ id, title: txt(100).min(1), description: txt(400), active: z.boolean() })).max(30),
  updatedAt: z.string(),
});
