export interface PresetArticle {
  id: string;
  category: string;
  title: string;
  url: string;
  englishContent: string;
  teluguContent: string;
  defaultLanguage: 'English' | 'Telugu';
}

export const PRESET_ARTICLES: PresetArticle[] = [
  {
    id: "space-discovery",
    category: "Science & Space",
    title: "Discovery of Ancient Water Ice Reservoirs on Mars",
    url: "https://science.nasa.gov/mars/water-ice-reservoirs",
    defaultLanguage: "English",
    englishContent: `NASA's latest Mars Reconnaissance Orbiter data has revealed substantial underground reservoirs of water ice located just beneath the Martian surface in the mid-latitude regions. 

These ice sheets are estimated to be over 100 meters thick and represent a major milestone for potential future human missions to Mars. Scientists suggest that these reservoirs are highly accessible, potentially offering a direct source of drinking water, oxygen generation, and rocket fuel propellant for astronauts. 

The discovery also raises intriguing possibilities about past Martian life, as deep ice sheets could have preserved biological signatures from millions of years ago when liquid water flowed freely on the red planet. Further exploration is planned with advanced radar systems to map the precise boundaries of these sheets.`,
    teluguContent: `నాసా యొక్క లేటెస్ట్ మార్స్ ఆర్బిటర్ పంపిన డేటా ప్రకారం అంగారక గ్రహం (మార్స్) ఉపరితలానికి కొద్దిగా దిగువన భారీ భూగర్భ మంచు నిల్వలు కనుగొనబడ్డాయి.

ఈ మంచు పొరలు 100 మీటర్ల కంటే ఎక్కువ మందంతో ఉన్నాయని అంచనా వేశారు. ఇది భవిష్యత్తులో అంగారకుడిపైకి వెళ్ళే వ్యోమగాములకు ఎంతో కీలకమైనదిగా మారనుంది. ఈ మంచు నిల్వల ద్వారా త్రాగునీరు, ఆక్సిజన్ మరియు రాకెట్ ఇంధన తయారీకి కావలసిన వనరులను నేరుగా సేకరించవచ్చని శాస్త్రవేత్తలు భావిస్తున్నారు.

ఈ పరిశోధన మార్స్‌పై ఒకప్పుడు జీవం ఉండేదా అనే కోణంలో సరికొత్త అవకాశాలను తెరిచింది. గతంలో ద్రవరూప నీరు ప్రవహించిన కాలం నాటి జీవకణాల అవశేషాలు ఈ మంచు పొరల్లో భద్రంగా ఉండే అవకాశం ఉందని పరిశోధకులు అంచనా వేస్తున్నారు.`
  },
  {
    id: "tech-innovation",
    category: "Technology",
    title: "India Emerges as Global Hub for Clean Tech R&D",
    url: "https://pib.gov.in/clean-energy-innovation-hub",
    defaultLanguage: "Telugu",
    englishContent: `India is rapidly transforming into a global leader in clean technology research and development, spearheaded by massive public and private partnerships in green hydrogen, solar photovoltaic cell manufacturing, and next-generation solid-state batteries.

With over $15 billion in investments flowing into the renewable sector over the past fiscal year, research hubs in Hyderabad, Bangalore, and Pune have registered a record number of international patents. Global tech giants are actively establishing advanced R&D centers in these cities to leverage high-quality engineering talent.

Government subsidies under the Production Linked Incentive (PLI) scheme have catalyzed local manufacturing, reducing dependence on imported materials. The focus is now shifting toward integrating artificial intelligence to optimize grid distribution and storage efficiency nationwide.`,
    teluguContent: `భారతదేశం క్లీన్ టెక్నాలజీ (పరిశుభ్రమైన ఇంధనం) రంగంలో అంతర్జాతీయ పరిశోధన మరియు అభివృద్ధి (R&D) కేంద్రంగా వేగంగా ఎదుగుతోంది. గ్రీన్ హైడ్రోజన్, సోలార్ ప్యానెల్స్ మరియు అత్యాధునిక సాలిడ్-స్టేట్ బ్యాటరీల విభాగాల్లో ప్రభుత్వ-ప్రైవేట్ భాగస్వామ్యాలు దీనికి ప్రధాన కారణం.

గడచిన ఆర్థిక సంవత్సరంలో ఈ పునరుత్పాదక ఇంధన రంగంలోకి దాదాపు 15 బిలియన్ డాలర్ల పెట్టుబడులు వచ్చాయి. హైదరాబాద్, బెంగళూరు మరియు పూణే నగరాలలోని పరిశోధనా కేంద్రాలు రికార్డు స్థాయిలో పేటెంట్లను నమోదు చేశాయి. ప్రపంచ స్థాయి సాంకేతిక దిగ్గజాలు ఇక్కడి నైపుణ్యాన్ని ఉపయోగించుకునేందుకు తమ R&D విభాగాలను ఏర్పాటు చేస్తున్నాయి.

ప్రభుత్వం ప్రవేశపెట్టిన 'ప్రొడక్షన్ లింక్డ్ ఇన్సెంటివ్' (PLI) పథకం స్థానిక తయారీ రంగానికి ఊతమిచ్చింది. ప్రస్తుతం పరిశోధకులు విద్యుత్ గ్రిడ్ల పంపిణీ మరియు ఇంధన నిల్వ సామర్థ్యాన్ని పెంచేందుకు ఆర్టిఫిషియల్ ఇంటెలిజెన్స్ (AI) వాడకంపై దృష్టి సారిస్తున్నారు.`
  },
  {
    id: "archeology-discovery",
    category: "History & Heritage",
    title: "Ancient Sanskrit Inscriptions Unveiled in Telangana Temple",
    url: "https://asi.nic.in/ancient-inscriptions-temple",
    defaultLanguage: "Telugu",
    englishContent: `A team of archaeologists from the Archaeological Survey of India (ASI) has unearthed rare Sanskrit inscriptions dating back to the late Badami Chalukya period at an ancient temple site in Telangana.

The inscriptions, etched on a basalt stone pillar, record details of land grants made to educational institutions and specify local administrative laws of the 8th century AD. Epigraphists believe these records provide unprecedented insights into the administrative cohesion, trade guilds, and social structure of the Deccan plateau.

Furthermore, the pillar features intricate relief sculptures depicting traditional dance forms and instruments, offering a treasure trove of cultural history. Preservation efforts have begun to protect the temple structures from environmental weathering.`,
    teluguContent: `తెలంగాణలోని ఒక పురాతన ఆలయ ప్రాంగణంలో బాదామి చాళుక్యుల కాలం నాటి అరుదైన సంస్కృత శాసనాలను ఆర్కియాలజికల్ సర్వే ఆఫ్ ఇండియా (ASI) బృందం కనుగొంది.

నల్లరాతి స్తంభంపై చెక్కబడిన ఈ శాసనాలు, క్రీస్తుశకం 8వ శతాబ్దానికి చెందిన స్థానిక విద్యా సంస్థలకు ఇచ్చిన భూరి విరాళాల గురించి మరియు అప్పటి పరిపాలనా నియమాలను వివరిస్తున్నాయి. దక్కన్ ప్రాంతంలోని నాటి వ్యాపార శ్రేణులు, పరిపాలనా సామర్థ్యం మరియు సామాజిక జీవనం గురించి అర్థం చేసుకోవడానికి ఈ ఆధారాలు ఎంతో సహాయపడతాయని నిపుణులు భావిస్తున్నారు.

ఈ చారిత్రక స్తంభంపై అప్పటి సాంప్రదాయ నృత్య రీతులు మరియు సంగీత వాయిద్యాల శిల్పాలు కూడా చెక్కబడి ఉన్నాయి. ఈ ఆలయ నిర్మాణాలను పర్యావరణ ప్రభావాల నుండి రక్షించడానికి ప్రత్యేక రక్షణ చర్యలు ప్రారంభమయ్యాయి.`
  }
];
