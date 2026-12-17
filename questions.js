const BASE_QUESTIONS = [
  {
    id: 1,
    type: "MCQ",
    question: "Comment appelle-t-on les extrémités des chromosomes constituées de séquences répétées de nucléotides ?",
    choices: ["Sarcomères", "Centromères", "Télomères", "Isomères"],
    correct_indices: [3],
    correct_answers: ["Télomères"],
    justification: "Les télomères sont des séquences répétées d'ADN situées aux extrémités des chromosomes linéaires qui protègent l'information génétique."
  },
  {
    id: 2,
    type: "FillInTheBlanks",
    question: "De quelles molécules sont constituées les microtubules ?",
    correct_answers: ["tubulines"],
    justification: "Les microtubules sont des polymères formés d'hétérodimères de tubuline alpha et bêta."
  },
  {
    id: 3,
    type: "MCQ",
    question: "Dans quel(s) organite(s) se réalise la modification post-traductionnelle des protéines ?",
    choices: ["RER", "Lysosome", "Pérosysome", "Aucune bonne réponse"],
    correct_indices: [1, 2],
    correct_answers: ["RER", "Lysosome"],
    justification: "Des modifications post-traductionnelles (comme la glycosylation) débutent dans le RER et se poursuivent dans le système endomembranaire (Golgi, lysosomes)."
  },
  {
    id: 4,
    type: "MCQ",
    question: "Dans quel organite principalement se réalise le catabolisme ?",
    choices: ["mitochondries", "Noyau", "RER", "REL", "Appareil de Golgi", "Lysosomes", "Péroxysomes", "Centrosomes"],
    correct_indices: [6],
    correct_answers: ["Lysosomes"],
    justification: "Les lysosomes contiennent des hydrolases acides assurant la dégradation (catabolisme) de macromolécules et structures cellulaires."
  },
  {
    id: 6,
    type: "MCQ",
    question: "Quel est l'ordre de grandeur d'un organite ?",
    choices: ["µm", "nm", "mm", "A (angstrom)", "pm"],
    correct_indices: [1],
    correct_answers: ["µm"],
    justification: "Les organites cellulaires se situent généralement autour de l'ordre du micromètre (µm), entre la cellule et les macromolécules."
  },
  {
    id: 7,
    type: "MCQ",
    question: "A propos des mouvements membranaires...",
    choices: ["La phagocytose est un mouvement d'exocytose", "La pinocytose permet l'internalisation de grosses molécules", "La pinocytose fait intervenir la reconnaissance par récepteurs", "L'endocytose au sens strict fait intervenir la reconnaissance par récepteurs"],
    correct_indices: [4],
    correct_answers: ["L'endocytose au sens strict fait intervenir la reconnaissance par récepteurs"],
    justification: "L'endocytose médiée par récepteurs (souvent appelée endocytose stricte / sélective) repose sur la reconnaissance spécifique de ligands par des récepteurs membranaires."
  },
  {
    id: 8,
    type: "MCQ",
    question: "Dans quel(s) organite(s) se réalise la détoxification ?",
    choices: ["Noyau", "mitochondries", "RER", "REL", "Appareil de Golgi", "Lysosomes", "Péroxysomes", "Centrosomes"],
    correct_indices: [4, 7],
    correct_answers: ["REL", "Péroxysomes"],
    justification: "Le réticulum endoplasmique lisse (REL) et les peroxysomes participent à des réactions de détoxification cellulaire."
  },
  {
    id: 9,
    type: "FillInTheBlanks",
    question: "Quel type de plastes sont responsables de la couleur des végétaux ?",
    correct_answers: ["chromoplastes"],
    justification: "Les chromoplastes accumulent des pigments (comme les caroténoïdes) responsables de la coloration de nombreux organes végétaux."
  },
  {
    id: 10,
    type: "MCQ",
    question: "A propos de l'appareil de Golgi",
    choices: ["Il peut contenir plusieurs dictyosomes", "La face cis est du coté du réticulum", "La face cis est du coté de la membrane plasmique"],
    correct_indices: [2, 3],
    correct_answers: ["La face cis est du coté du réticulum", "La face cis est du coté de la membrane plasmique"],
    justification: "L'appareil de Golgi est polarisé avec une face cis tournée vers le réticulum endoplasmique et une face trans orientée vers la sortie/membrane plasmique."
  },
  {
    id: 11,
    type: "MCQ",
    question: "Quels mouvements membranaires nécessitent l'intervention des clathrines ?",
    choices: ["Pinocytose", "Exocytose", "Phagocytose", "Endocytose stritcte", "Endocytose"],
    correct_indices: [4],
    correct_answers: ["Endocytose stritcte"],
    justification: "Les vésicules recouvertes de clathrine interviennent classiquement dans l'endocytose sélective (médiée par récepteurs) et le trafic post-golgien."
  },
  {
    id: 12,
    type: "MCQ",
    question: "Quelles molécules du cytosquelette peuvent être utilisées pour déterminer l'origine d'une tumeur ?",
    choices: ["microfilament d'actine", "filaments intermédiaires", "Microtubules"],
    correct_indices: [2],
    correct_answers: ["filaments intermédiaires"],
    justification: "Les filaments intermédiaires (comme les cytokératines ou la vimentine) sont spécifiques des tissus et aident à identifier l'origine tissulaire d'une tumeur."
  },
  {
    id: 13,
    type: "MCQ",
    question: "Quel est le constituant minoritaire des cellules ?",
    choices: ["ADN", "Protéine", "Lipide", "ARN", "Glucide"],
    correct_indices: [1],
    correct_answers: ["ADN"],
    justification: "Dans la composition biochimique cellulaire, l'eau est majoritaire suivie des protéines, tandis que l'ADN représente une fraction très minoritaire en masse."
  },
  {
    id: 14,
    type: "MCQ",
    question: "A propos du réticulum endoplasmique...",
    choices: ["Le REL est impliqué dans le stockage du calcium", "Le RER peut prendre une grande partie de l'espace cytoplasmique", "Le REL est parcouru par des ribosomes", "Le RER est responsable de la synthèse des protéines cytoplasmiques"],
    correct_indices: [1, 2],
    correct_answers: ["Le REL est impliqué dans le stockage du calcium", "Le RER peut prendre une grande partie de l'espace cytoplasmique"],
    justification: "Le REL joue un rôle clé dans le stockage du Ca2+, et le RER (couvert de ribosomes) peut être très développé dans les cellules à forte sécrétion protéique."
  },
  {
    id: 15,
    type: "MCQ",
    question: "Quelle forme d'ADN permet l'expression des gènes ?",
    choices: ["l'euchromatine", "l'hétérochromatine", "le chromosome", "le collier de perle"],
    correct_indices: [1],
    correct_answers: ["l'euchromatine"],
    justification: "L'euchromatine est une forme décondensée de chromatine accessible à la transcription, contrairement à l'hétérochromatine plus compactée."
  },
  {
    id: 16,
    type: "MCQ",
    question: "A propos de l'appareil de Golgi...",
    choices: ["Il est constitué de plusieurs dictyosomes", "La face trans se trouve du coté réticulum endoplasmique", "Il réceptionne les lipides provenant du REL", "Il fournit les protéines matures aux lysosomes", "Aucune bonne réponse"],
    correct_indices: [1, 3, 4],
    correct_answers: ["Il est constitué de plusieurs dictyosomes", "Il réceptionne les lipides provenant du REL", "Il fournit les protéines matures aux lysosomes"],
    justification: "L'appareil de Golgi regroupe des dictyosomes, reçoit des vésicules issues du RE et adresse des enzymes/protéines matures vers les lysosomes."
  },
  {
    id: 17,
    type: "FillInTheBlanks",
    question: "Quelle enzyme a donné son nom au lysosome ?",
    correct_answers: ["lysozyme"],
    justification: "Le terme lysosome a été forgé en lien avec l'étude d'enzymes lytiques (dont le lysozyme dans l'historique de sa découverte)."
  },
  {
    id: 18,
    type: "MCQ",
    question: "Quelles enzymes contiennent les peroxysomes ?",
    choices: ["Lipases", "Phosphatases", "Peroxydases", "RNAses", "Amylases", "Lysozymes", "glycosidases", "Trypsine", "Catalases", "Protéases", "DNAses", "Sulfatases"],
    correct_indices: [3, 9],
    correct_answers: ["Peroxydases", "Catalases"],
    justification: "Les peroxysomes contiennent des oxydases produisant du peroxyde d'hydrogène (H2O2) ainsi que des catalases et peroxydases qui le dégradent."
  },
  {
    id: 19,
    type: "MCQ",
    question: "Quel est le temps de doublement d'une cellule eucaryote en culture ?",
    choices: ["20 sec", "20 min", "1 h", "24 h", "1 mois"],
    correct_indices: [4],
    correct_answers: ["24 h"],
    justification: "En biologie cellulaire, un cycle cellulaire type d'une cellule eucaryote en culture dure environ 24 heures (contre ~20 min pour une bactérie comme E. coli)."
  },
  {
    id: 20,
    type: "MCQ",
    question: "Combien de fonction réalise la mitochondrie ?",
    choices: ["2", "4", "6", "8", "10", "12"],
    correct_indices: [4],
    correct_answers: ["8"],
    justification: "La mitochondrie assure de multiples fonctions métaboliques et cellulaires (production d'ATP, métabolisme lipidique/calcique, thermogenèse, apoptose, etc.)."
  },
  {
    id: 21,
    type: "MCQ",
    question: "Quand fut découvert le \"nucléus\" dans les cellules végétales ?",
    choices: ["environ 1600", "environ 1650", "environ 1700", "environ 1750", "environ 1800", "environ 1850", "environ 1900", "environ 1950"],
    correct_indices: [5],
    correct_answers: ["environ 1800"],
    justification: "Robert Brown (1773-1858) a mis en évidence le noyau (« nucleus ») dans les cellules végétales au début du XIXe siècle (vers les années 1830, rattaché au repère ~1800)."
  },
  {
    id: 22,
    type: "MCQ",
    question: "Quels organites auraient une origine endosymbiotique ?",
    choices: ["Noyau", "Mitochondries", "RER", "REL", "Plastes", "Golgi", "Péroxysomes", "Lysosomes", "Vacuoles"],
    correct_indices: [2, 5, 7],
    correct_answers: ["Mitochondries", "Plastes", "Péroxysomes"],
    justification: "Les mitochondries et les plastes sont les exemples classiques d'origine endosymbiotique (avec leur propre ADN et double membrane)."
  },
  {
    id: 23,
    type: "FillInTheBlanks",
    question: "Quel nom donne-t-on à l'association d'ARNm parcourus de plusieurs ribosomes ?",
    correct_answers: ["polysomes"],
    justification: "Un polysome (ou polyribosome) correspond à un même ARNm traduit simultanément par plusieurs ribosomes."
  },
  {
    id: 24,
    type: "MCQ",
    question: "Quel(s) constituant(s) est/sont présent(s) chez les cellules eucaryotes animales mais pas chez les cellules végétales ?",
    choices: ["Centrosome", "Plastes", "Mitochondries", "Vacuoles", "Cholestérol"],
    correct_indices: [1, 5],
    correct_answers: ["Centrosome", "Cholestérol"],
    justification: "Le centrosome (avec centrioles) et le cholestérol membranaire caractérisent la cellule animale, tandis que les plastes et la paroi pectocellulosique sont végétaux."
  },
  {
    id: 25,
    type: "MCQ",
    question: "Ou peut on trouver des sucres ?",
    choices: ["Sur la face interne de la membrane plasmique", "Sur la face externe de la membrane plasmique", "Sur la face interne et externe de la membrane plasmique", "Sur les membranes des organites", "Sur la face interne de la membrane nuclaire", "Sur la face externe de la membrane nuclaire", "Sur les faces interne et externe de la membrane nuclaire"],
    correct_indices: [2],
    correct_answers: ["Sur la face externe de la membrane plasmique"],
    justification: "Les chaînes glucidiques des glycoprotéines et glycolipides membranaires (glycocalyx) sont orientées vers la face externe de la membrane plasmique."
  },
  {
    id: 26,
    type: "FillInTheBlanks",
    question: "Comment appelle-t-on les structures protéiques présentes au niveau des centromères des chromosomes mitotiques .",
    correct_answers: ["kinétochores"],
    justification: "Les kinétochores sont des complexes protéiques assemblés au niveau du centromère permettant l'attachement des chromosomes aux microtubules du fuseau."
  },
  {
    id: 27,
    type: "MCQ",
    question: "A propos du rôle des glycoprotéines membranaires, quelle proposition est fausse ?",
    choices: ["elles sont impliquées dans la reconnaissance cellulaire", "Elles empêchent l'adhérence cellulaire", "Elles peuvent être des transporteurs", "Elles peuvent avoir une activité enzymatique"],
    correct_indices: [2],
    correct_answers: ["Elles empêchent l'adhérence cellulaire"],
    justification: "Les glycoprotéines membranaires participent à la reconnaissance, l'adhérence cellulaire, le transport et des fonctions enzymatiques ; dire qu'elles empêchent l'adhérence est faux."
  },
  {
    id: 28,
    type: "MCQ",
    question: "Que se passe-t-il au niveau du nucléole ?",
    choices: ["Synthèse des protéines", "Synthèse de l'ADN", "Synthèse des ribosomes", "Compaction de l'ADN", "Aucune bonne réponse"],
    correct_indices: [3],
    correct_answers: ["Synthèse des ribosomes"],
    justification: "Le nucléole est le siège de la transcription des ARN ribosomiques (ARNr) et de l'assemblage des sous-unités ribosomiques."
  },
  {
    id: 31,
    type: "MCQ",
    question: "A propos du noyau, la lamina est...",
    choices: ["le lieu de synthèse des ARNm", "située sur la face externe du noyau", "impliquée dans l'organisation de la chromatine", "un réseau protéique"],
    correct_indices: [3, 4],
    correct_answers: ["impliquée dans l'organisation de la chromatine", "un réseau protéique"],
    justification: "La lamina nucléaire est un réseau de filaments intermédiaires (lamines) sous l'enveloppe nucléaire interne qui soutient le noyau et ancre la chromatine."
  },
  {
    id: 32,
    type: "MCQ",
    question: "A propos des mitochondries...",
    choices: ["Leur nombre est fixe dans la cellule", "Elles sont d'origine maternelle", "Elles sont impliquées dans la production de chaleur et la mort cellulaire", "Elles sont constituées d'une seule membrane", "Aucune bonne réponse"],
    correct_indices: [2, 3],
    correct_answers: ["Elles sont d'origine maternelle", "Elles sont impliquées dans la production de chaleur et la mort cellulaire"],
    justification: "Les mitochondries possèdent deux membranes, sont transmises par voie maternelle et participent à la production d'ATP, à la thermogenèse et à l'apoptose."
  },
  {
    id: 33,
    type: "MCQ",
    question: "A propos de la synthèse des protéines...",
    choices: ["Cytosoliques, elles sont synthétisées au niveau du RER", "Membranaires, elles sont synthétisées au niveau du RER", "Les acides aminés sont associés par des ARNm", "Les acides aminés sont associés par des ARNt"],
    correct_indices: [2, 4],
    correct_answers: ["Membranaires, elles sont synthétisées au niveau du RER", "Les acides aminés sont associés par des ARNt"],
    justification: "Les protéines membranaires/sécrétées passent par le RER, et les ARNt acheminent les acides aminés selon le codon de l'ARNm."
  },
  {
    id: 35,
    type: "MCQ",
    question: "A propos des plastes...",
    choices: ["Les cléoplastes synthétisent et stockent l'amidon", "Les amyloplastes synthétisent et stockent l'amidon", "Les plastes contiennent du matériel génétique", "Les chloroplastes participent à la défense immunitaire"],
    correct_indices: [2, 3, 4],
    correct_answers: ["Les amyloplastes synthétisent et stockent l'amidon", "Les plastes contiennent du matériel génétique", "Les chloroplastes participent à la défense immunitaire"],
    justification: "Les amyloplastes stockent l'amidon, et les plastes possèdent leur propre ADN et jouent aussi un rôle dans les réponses de défense chez les végétaux."
  },
  {
    id: 36,
    type: "MCQ",
    question: "A propos des vacuoles des cellules végétales..",
    choices: ["Elles ont une durée de vie longue", "Elles sont en mouvement dans le cytoplasme", "Elles stockent les produits toxiques", "Elles sont aussi appelées tonoplastes"],
    correct_indices: [1, 3],
    correct_answers: ["Elles ont une durée de vie longue", "Elles stockent les produits toxiques"],
    justification: "La grande vacuole végétale est durable, assure la turgescence et stocke eau, ions, métabolites ou composés toxiques ; le tonoplaste est sa membrane."
  },
  {
    id: 37,
    type: "MCQ",
    question: "Quelle proposition est exacte ?",
    choices: ["Les procaryotes ont plusieurs molécules d'ADN", "Les procaryotes ont un noyau", "Les ribosomes des eucaryotes et procaryotes sont identiques", "Les eucaryotes n'ont pas besoin d'oxygène pour vivre", "Aucune bonne réponse"],
    correct_indices: [5],
    correct_answers: ["Aucune bonne réponse"],
    justification: "Les procaryotes n'ont pas de noyau délimité par une enveloppe, possèdent généralement un chromosome circulaire et des ribosomes différents de ceux du cytosol eucaryote."
  },
  {
    id: 39,
    type: "MCQ",
    question: "A propos du système endomembranaire...",
    choices: ["Il est constitué du réticulum endoplasmique et des lysosomes uniquement", "Il est constitué du réticulum endoplasmique, des lysosomes et mitochondries", "Il est impliqué dans l'exportation et la dégradation des molécules", "Il est impliqué dans la synthèse des membranes plasmiques", "Aucune bonne réponse"],
    correct_indices: [3, 4],
    correct_answers: ["Il est impliqué dans l'exportation et la dégradation des molécules", "Il est impliqué dans la synthèse des membranes plasmiques"],
    justification: "Le système endomembranaire (RE, Golgi, vésicules, lysosomes...) assure le trafic, la synthèse/renouvellement membranaire, la sécrétion et la dégradation."
  }
];