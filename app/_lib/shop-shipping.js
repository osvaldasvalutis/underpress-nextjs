const shippingMethods = [
  { value: "postLtTerminal", label: "LP EXPRESS paštomatu", price: 4 },
  { value: "bus", label: "Autobusų siuntomis", price: 9 },
  { value: "pickup", label: "Atsiimsiu Klaipėdoje", price: 0 },
]

// oversized products don't fit a parcel terminal, the rest needn't the bus
export function getShopShippingMethods(hasOversized) {
  return shippingMethods.filter(
    ({ value }) => value !== (hasOversized ? "postLtTerminal" : "bus")
  )
}

export const getShopShippingLabel = (method) =>
  shippingMethods.find(({ value }) => value === method)?.label

export const shopShippingBusStations = Object.entries({
  vilnius: "Vilniaus autobusų stotis (Sodų g. 22)",
  kaunas: "Kauno autobusų stotis (Vytauto pr. 24)",
  siauliai: "Šiaulių autobusų stotis (Tilžės g. 109)",
  panevezys: "Panevėžio autobusų stotis (Savanorių a. 5)",
  alytus: "Alytaus autobusų stotis (Naujoji g. 17L)",
  marijampole: "Marijampolės autobusų stotis (Stoties g. 2B)",
  kedainiai: "Kėdainių autobusų stotis (Basanavičiaus g. 93)",
  prienai: "Prienų autobusų stotis (Vytauto g. 11)",
  vilkaviskis: "Vilkaviškio autobusų stotis (Vytauto g. 103)",
  anyksciai: "Anykščių autobusų stotis (A. Vienuolio g. 1)",
  birzai: "Biržų autobusų stotis (J. Basanavičiaus g. 1)",
  druskininkai: "Druskininkų autobusų stotis (Gardino g. 1)",
  jonava: "Jonavos autobusų stotis (Turgaus g. 1)",
  joniskis: "Joniškio autobusų stotis (Vilniaus g. 54)",
  jurbarkas: "Jurbarko autobusų stotis (Vydūno g. 7)",
  kelme: "Kelmės autobusų stotis (V. Putvinskio g. 5)",
  kupiskis: "Kupiškio autobusų stotis (Gedimino g. 96)",
  kursenai: "Kuršėnų autobusų stotis (Vilniaus g. 45A)",
  mazeikiai: "Mažeikių autobusų stotis (Respublikos g. 17)",
  moletai: "Molėtų autobusų stotis (Vilniaus g. 2)",
  naujojiakmene: "Naujosios Akmenės autobusų stotis (J. Dalinkevičiaus g. 1)",
  pakruojis: "Pakruojo autobusų stotis (Vilniaus g. 22)",
  palanga: "Palangos autobusų stotis (Klaipėdos pl. 42)",
  pasvalys: "Pasvalio autobusų stotis (Vilniaus g. 39)",
  plunge: "Plungės autobusų stotis (Stoties g. 29)",
  radviliskis: "Radviliškio autobusų stotis (Gedimino g. 31)",
  raseiniai: "Raseinių autobusų stotis (Vilniaus g. 91)",
  rokiskis: "Rokiškio autobusų stotis (Panevėžio g. 7)",
  skuodas: "Skuodo autobusų stotis (Vilniaus g. 34)",
  sakiai: "Šakių autobusų stotis (Aušros g. 3)",
  silale: "Šilalės autobusų stotis (Tauragės g. 1)",
  silute: "Šilutės autobusų stotis (Tilžės g. 22)",
  taurage: "Tauragės autobusų stotis (Dariaus ir Girėno g. 38A)",
  telsiai: "Telšių autobusų stotis (Gedimino g. 1)",
  trakai: "Trakų autobusų stotis (Vytauto g. 90)",
  ukmerge: "Ukmergės autobusų stotis (Vytauto g. 111)",
  utena: "Utenos autobusų stotis (A. Baranausko g. 7)",
  varena: "Varėnos autobusų stotis (Savanorių g. 5)",
  zarasai: "Zarasų autobusų stotis (Savanorių g. 7)",
  nida: "Nidos autobusų stotis (Naglių g. 18E)",
}).map(([value, label]) => ({ value, label }))

export const shopShippingOversizedNote =
  "Didelio formato siunta. Siuntimas galimas tik per autobusų stotį."
