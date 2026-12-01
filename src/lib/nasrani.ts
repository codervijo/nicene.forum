// Content for /nasrani/ — kept as data so the visible FAQ and FAQPage JSON-LD stay identical.

export interface WordUsage {
  language: string;
  form: string;
  meaning: string;
}

/** How the word Nasrani (and its cognates) is used around the world. */
export const nasraniAroundTheWorld: WordUsage[] = [
  {
    language: "Greek (New Testament)",
    form: "Nazōraios · Nazarēnos",
    meaning:
      "“The Nazarene” — a title of Jesus of Nazareth (Matthew 2:23). In Acts 24:5 Paul is accused of being a ringleader of “the sect of the Nazarenes,” one of the earliest outside names for his followers.",
  },
  {
    language: "Syriac",
    form: "Nasraya",
    meaning:
      "The Aramaic-speaking churches of the East used this form for Christians. The Syriac liturgical tradition is how the word reached India.",
  },
  {
    language: "Malayalam (Kerala)",
    form: "Nasrani · Nasrani Mappila",
    meaning:
      "The traditional name for the Saint Thomas Christians of Kerala, also called Syrian Christians. “Mappila” is an old Kerala honorific shared with Kerala’s Muslim and Jewish communities.",
  },
  {
    language: "Arabic",
    form: "Naṣrānī · plural Naṣārā",
    meaning:
      "The ordinary Arabic word for a Christian. The Qur’an uses an-Naṣārā for Christians (for example 2:62 and 5:82), so the word is familiar across the Muslim world.",
  },
  {
    language: "Hebrew",
    form: "Notzri",
    meaning: "The standard word for a Christian in Hebrew, from the same root as Nazareth.",
  },
  {
    language: "Malay and Indonesian",
    form: "Nasrani",
    meaning:
      "Used alongside Kristen, especially in Islamic religious writing. Hence the common search “is Nasrani the same as Kristen?” (apakah Nasrani dan Kristen itu sama).",
  },
  {
    language: "Persian, Urdu and Turkish",
    form: "Nasrani · Nasara",
    meaning:
      "Borrowed from Arabic, mostly in religious or older literary usage, where Isai or Hristiyan is now more common.",
  },
];

export interface NasraniChurch {
  name: string;
  note: string;
}

/** Churches that trace their descent from the Saint Thomas Christian community of Kerala. */
export const nasraniChurches: NasraniChurch[] = [
  {
    name: "Syro-Malabar Catholic Church",
    note: "East Syriac liturgy, in full communion with Rome.",
  },
  {
    name: "Syro-Malankara Catholic Church",
    note: "West Syriac liturgy; entered communion with Rome in 1930.",
  },
  {
    name: "Malankara Orthodox Syrian Church",
    note: "Oriental Orthodox; autocephalous, under the Catholicos of the East.",
  },
  {
    name: "Jacobite Syrian Christian Church",
    note: "Oriental Orthodox; part of the Syriac Orthodox Church of Antioch.",
  },
  {
    name: "Mar Thoma Syrian Church",
    note: "Reformed in the nineteenth century; West Syriac liturgy in the vernacular.",
  },
  {
    name: "Malabar Independent Syrian Church",
    note: "Based at Thozhiyur; an independent Oriental tradition.",
  },
  {
    name: "Chaldean Syrian Church",
    note: "Based at Thrissur; part of the Assyrian Church of the East.",
  },
  {
    name: "St. Thomas Evangelical Church of India",
    note: "Evangelical; formed in 1961 from within the Mar Thoma tradition.",
  },
];

export interface Faq {
  q: string;
  a: string;
}

export const nasraniFaq: Faq[] = [
  {
    q: "Is Nasrani the same as Christian?",
    a: "Yes. In Malayalam, Arabic, Malay, Indonesian and Hebrew the word simply means a Christian — a follower of Jesus of Nazareth. In Kerala it is used specifically for the Saint Thomas (Syrian) Christians.",
  },
  {
    q: "Some say “Nasrani bukan Kristen” — that Nasrani are not Christians. Is that right?",
    a: "No. The claim usually rests on the fourth-century writer Epiphanius, who described a small Jewish-Christian group he called Nazoraeans. That historical sect is a separate question. The word Nasrani itself has meant Christians in general for well over a thousand years, and Christians in Kerala and the Middle East use it of themselves.",
  },
  {
    q: "Who are the Nasrani Christians of Kerala?",
    a: "They are the Saint Thomas Christians, whose tradition holds that the Apostle Thomas preached in India in the first century. Over centuries they developed through the Syriac liturgical tradition and today belong to several churches — Catholic, Oriental Orthodox, Mar Thoma and Evangelical.",
  },
  {
    q: "Did Saint Thomas really come to India?",
    a: "The community’s tradition places his arrival in AD 52 and his death near Mylapore in Chennai. Early Christian writings associate Thomas with India, and a Christian community in Kerala is well attested by the early medieval period. How much of the detailed tradition can be confirmed historically is a real question, and one we treat with care.",
  },
  {
    q: "Do I need to be a Nasrani to join the Forum?",
    a: "No. The Nasrani Nicene Forum is one part of The Nicene Forum, which welcomes Christians of every Indian tradition — Latin Catholic, Protestant, Pentecostal, Anglican and others — without regard to caste, ancestry or region.",
  },
  {
    q: "What is Ras Nasrani?",
    a: "A headland on Egypt’s Red Sea coast near Sharm el-Sheikh, known for diving. Its Arabic name means “Cape of the Christian.” It is one of several places in the Arab world named with the word.",
  },
];
