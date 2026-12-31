// what a product can require the buyer to tell. `slug` is what the database
// and the carts in visitors' browsers keep: don't change it
export const shopRequiredInfo = [
  {
    slug: "color",
    title: "Spalva",
    description: "Įrašykite, kokia spalva spausdinti tekstą ir iliustracijas.",
  },
  { slug: "colors", title: "Spalvos" },
  {
    slug: "text",
    title: "Tekstas",
    description:
      "Įveskite tekstą spausdinimui. Ištaisykite rašybos klaidas – tekstas bus atspausdintas toks, kokį pateiksite.",
  },
  {
    slug: "names",
    title: "Vardai",
    description:
      "Įveskite vardus spausdinimui, vardus atskirkite kableliais arba naujomis eilutėmis. Ištaisykite rašybos klaidas – vardai bus atspausdinti tokie, kokius pateiksite.",
  },
]

// `text` of a paper: the text colors readable on it
export const shopRequiredInfoTextColors = [
  {
    value: "1",
    label: "Juodas arba spalvotas tekstas",
  },
  {
    value: "2",
    label: "Baltas tekstas",
  },
]

export const shopRequiredInfoPaperColors = [
  {
    value: "4aSoNGBgVO",
    label: "Sniego balta",
    color: "#ffffff",
    text: ["1"],
  },
  {
    value: "3PmGfmmfi1",
    label: "Migdolų pienas",
    color: "#f9f7f2",
    text: ["1"],
  },
  {
    value: "ZacYaRO7om",
    label: "Dramblio kaulas",
    color: "#f7f2e4",
    text: ["1"],
  },
  {
    value: "iAndNSK40h",
    label: "Vanilė",
    color: "#f7eed7",
    text: ["1"],
  },
  {
    value: "lnc2LAWGVr",
    label: "Smėlio ruda",
    color: "#e2ceb0",
    text: ["1"],
  },
  {
    value: "3ele9qpRyj",
    label: "Šviesus persikas",
    color: "#e0c2b1",
    text: ["1"],
  },
  {
    value: "FuipOAr2Yx",
    label: "Šviesiai pilka",
    color: "#e4e4e4",
    text: ["1"],
  },
  {
    value: "bXW4bQsbZu",
    label: "Pilka",
    color: "#c4c4c4",
    text: ["1", "2"],
  },
  {
    value: "vUuCh1VHSa",
    label: "Pelenų mėlyna",
    color: "#cad7ea",
    text: ["1"],
  },
  {
    value: "vz8cqnzKEJ",
    label: "Dangaus mėlyna",
    color: "#6ec4e5",
    text: ["1"],
  },
  {
    value: "ykH1qGho2q",
    label: "Šviesi alyvinė",
    color: "#d3cce2",
    text: ["1"],
  },
  {
    value: "sfcxsfT278",
    label: "Šviesi rožinė",
    color: "#f4d0db",
    text: ["1"],
  },
  {
    value: "pAYmp3JlDy",
    label: "Fukcijos rožinė",
    color: "#d87dad",
    text: ["1", "2"],
  },
  {
    value: "EvfvHMe19I",
    label: "Matcha arbata",
    color: "#bddbad",
    text: ["1"],
  },
  {
    value: "HPHy1WuUz6",
    label: "Kivis",
    color: "#9dc950",
    text: ["1"],
  },
  {
    value: "AuJTwdUNUy",
    label: "Citrinos geltona",
    color: "#f7f072",
    text: ["1"],
  },
  {
    value: "RFYGMc2AsR",
    label: "Persikas",
    color: "#f2bf9c",
    text: ["1"],
  },
  {
    value: "hzLmVkgNqI",
    label: "Mandarino oranžinė",
    color: "#ef8e4d",
    text: ["1", "2"],
  },
  {
    value: "ncxpSXvjzt",
    label: "Levandų violetinė",
    color: "#8162b2",
    text: ["2"],
  },
  {
    value: "Zx1n1TynxP",
    label: "Samanų žalia faktūrinis",
    color: "#8a8e68",
    text: ["2"],
  },
  {
    value: "pti5fBvjeG",
    label: "Migdolų pienas faktūrinis",
    color: "#f1eee4",
    text: ["1"],
  },
  {
    value: "NyUBHslLMm",
    label: "Pelenų rožinė faktūrinis",
    color: "#e8cdd8",
    text: ["1"],
  },
]
