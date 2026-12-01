import { z } from "zod";
export const categories = [
  {
    slug: "christianity-and-hinduism",
    title: "Christianity and Hinduism",
    description: "Engaging thoughtfully with belief, tradition, and the search for truth.",
  },
  {
    slug: "christianity-and-islam",
    title: "Christianity and Islam",
    description: "Exploring questions of revelation, Christ, and the nature of God.",
  },
  {
    slug: "christianity-and-atheism",
    title: "Christianity and Atheism",
    description: "Reasoned dialogue on belief, unbelief, and the meaning of existence.",
  },
  {
    slug: "reliability-of-scripture",
    title: "Reliability of Scripture",
    description:
      "Examining the transmission, interpretation, and historical foundations of the Bible.",
  },
  {
    slug: "historical-jesus-and-resurrection",
    title: "Historical Jesus and Resurrection",
    description: "Considering the historical evidence at the heart of Christian faith.",
  },
  {
    slug: "philosophy-and-christian-faith",
    title: "Philosophy and Christian Faith",
    description: "Faith and reason in conversation on life’s enduring questions.",
  },
  {
    slug: "early-church-and-christian-history",
    title: "Early Church and Christian History",
    description: "Learning from the texts, councils, and traditions of the ancient Church.",
  },
  {
    slug: "contemporary-challenges",
    title: "Contemporary Challenges to Christianity",
    description:
      "Responding carefully to the religious, ethical, and cultural questions of our time.",
  },
] as const;
export const registrationSchema = z
  .object({
    name: z.string().trim().min(1, "Please enter your name.").max(100),
    email: z.string().trim().email("Please enter a valid email address.").max(254),
    country: z.string().trim().min(1, "Please enter your country.").max(100),
    interests: z.array(z.string().max(100)).max(8),
    message: z.string().trim().max(3000),
    mailing_list: z.boolean(),
    website: z.string().max(0, "Submission could not be accepted."),
  })
  .strict();
export function pageHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} | The Nicene Forum` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} | The Nicene Forum` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
