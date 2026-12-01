import { z } from "zod";
export const categories = [
  {
    slug: "christianity-and-hinduism",
    /** <meta name="description"> (120-160 chars); `description` is the card copy. */
    metaDescription:
      "Christianity and Hinduism: engaging thoughtfully with belief, tradition, and the search for truth. Apologetics resources for Indian Christians worldwide.",
    title: "Christianity and Hinduism",
    description: "Engaging thoughtfully with belief, tradition, and the search for truth.",
  },
  {
    slug: "christianity-and-islam",
    /** <meta name="description"> (120-160 chars); `description` is the card copy. */
    metaDescription:
      "Christianity and Islam: exploring questions of revelation, Christ, and the nature of God. Reasoned apologetics resources for Indian Christians worldwide.",
    title: "Christianity and Islam",
    description: "Exploring questions of revelation, Christ, and the nature of God.",
  },
  {
    slug: "christianity-and-atheism",
    /** <meta name="description"> (120-160 chars); `description` is the card copy. */
    metaDescription:
      "Christianity and atheism: reasoned dialogue on belief, unbelief, and the meaning of existence. Apologetics resources for Indian Christians worldwide.",
    title: "Christianity and Atheism",
    description: "Reasoned dialogue on belief, unbelief, and the meaning of existence.",
  },
  {
    slug: "reliability-of-scripture",
    /** <meta name="description"> (120-160 chars); `description` is the card copy. */
    metaDescription:
      "Is the Bible reliable? Examining the transmission, interpretation, and historical foundations of Scripture. Apologetics resources from The Nicene Forum.",
    title: "Reliability of Scripture",
    description:
      "Examining the transmission, interpretation, and historical foundations of the Bible.",
  },
  {
    slug: "historical-jesus-and-resurrection",
    /** <meta name="description"> (120-160 chars); `description` is the card copy. */
    metaDescription:
      "The historical Jesus and the Resurrection: considering the historical evidence at the heart of Christian faith. Apologetics resources from The Nicene Forum.",
    title: "Historical Jesus and Resurrection",
    description: "Considering the historical evidence at the heart of Christian faith.",
  },
  {
    slug: "philosophy-and-christian-faith",
    /** <meta name="description"> (120-160 chars); `description` is the card copy. */
    metaDescription:
      "Philosophy and Christian faith: faith and reason in conversation on life’s enduring questions. Apologetics resources for Indian Christians worldwide.",
    title: "Philosophy and Christian Faith",
    description: "Faith and reason in conversation on life’s enduring questions.",
  },
  {
    slug: "early-church-and-christian-history",
    /** <meta name="description"> (120-160 chars); `description` is the card copy. */
    metaDescription:
      "The early Church and Christian history: learning from the texts, councils, and traditions of the ancient Church. Resources from The Nicene Forum.",
    title: "Early Church and Christian History",
    description: "Learning from the texts, councils, and traditions of the ancient Church.",
  },
  {
    slug: "contemporary-challenges",
    /** <meta name="description"> (120-160 chars); `description` is the card copy. */
    metaDescription:
      "Contemporary challenges to Christianity: responding carefully to the religious, ethical, and cultural questions of our time. Resources from The Nicene Forum.",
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
