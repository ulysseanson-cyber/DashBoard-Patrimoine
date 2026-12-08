/* exemple.js — DONNÉES FICTIVES (profil « Alex »), générées par outils/generer_exemple.py avec une graine fixe.
   Aucune donnée réelle. Ne pas modifier à la main : relancer le générateur. */
window.PATRIMOINE_EXEMPLE = {
 "schemaVersion": 3,
 "profil": {
  "nom": "Alex",
  "langue": "fr",
  "theme": "dark",
  "centimes": "petits",
  "deviseRef": "EUR",
  "taux": {
   "USD": 0.92
  },
  "tauxDate": {
   "USD": "2026-12-01"
  },
  "debutAffichage": "2025-01-01",
  "rappelJours": 30,
  "avecMateriel": true,
  "objectifEpingle": "global",
  "exemple": true
 },
 "comptes": [
  {
   "id": "livret-a",
   "famille": "epargne",
   "type": "Livret A",
   "nom": "Livret A",
   "devise": "EUR",
   "dateOuverture": null
  },
  {
   "id": "ldds",
   "famille": "epargne",
   "type": "LDDS",
   "nom": "LDDS",
   "devise": "EUR",
   "dateOuverture": null
  },
  {
   "id": "compte-usd",
   "famille": "epargne",
   "type": "Autre",
   "nom": "Compte en USD",
   "devise": "USD",
   "dateOuverture": "2025-07-01"
  },
  {
   "id": "pea",
   "famille": "investissement",
   "type": "PEA",
   "nom": "PEA",
   "devise": "EUR",
   "dateOuverture": null,
   "modeLignes": true
  },
  {
   "id": "av",
   "famille": "investissement",
   "type": "Assurance-vie",
   "nom": "Assurance-vie",
   "devise": "EUR",
   "dateOuverture": null
  },
  {
   "id": "pee",
   "famille": "investissement",
   "type": "PEE",
   "nom": "PEE",
   "devise": "EUR",
   "dateOuverture": null
  },
  {
   "id": "crypto",
   "famille": "investissement",
   "type": "Crypto",
   "nom": "Crypto",
   "devise": "EUR",
   "dateOuverture": null
  },
  {
   "id": "voiture",
   "famille": "autre",
   "type": "Véhicule",
   "nom": "Voiture",
   "devise": "EUR",
   "dateOuverture": null
  }
 ],
 "lignes": [
  {
   "compteId": "pea",
   "nom": "ETF Monde (exemple)",
   "ticker": "WRLD",
   "quantite": 38,
   "pru": 105.71,
   "cours": 120.13,
   "dateCours": "2026-12-01"
  },
  {
   "compteId": "pea",
   "nom": "ETF Europe (exemple)",
   "ticker": "EURP",
   "quantite": 55,
   "pru": 35.63,
   "cours": 38.31,
   "dateCours": "2026-12-01"
  },
  {
   "compteId": "pea",
   "nom": "Action Démo SA",
   "ticker": "DEMO",
   "quantite": 12,
   "pru": 83.98,
   "cours": 102.42,
   "dateCours": "2026-12-01"
  },
  {
   "compteId": "pea",
   "nom": "Espèces",
   "especes": true,
   "quantite": 1,
   "valeur": 877.41,
   "dateCours": "2026-12-01"
  }
 ],
 "snapshots": [
  {
   "date": "2025-01-01",
   "comptes": [
    {
     "id": "livret-a",
     "valeur": 3200.0
    },
    {
     "id": "ldds",
     "valeur": 1100.0
    },
    {
     "id": "pea",
     "valeur": 4200.0
    },
    {
     "id": "av",
     "valeur": 2600.0
    },
    {
     "id": "pee",
     "valeur": 1700.0
    },
    {
     "id": "crypto",
     "valeur": 700.0
    },
    {
     "id": "voiture",
     "valeur": 9500.0
    }
   ],
   "horsTotal": [],
   "passifs": null,
   "saisis": [
    "livret-a",
    "ldds",
    "pea",
    "av",
    "pee",
    "crypto",
    "voiture"
   ]
  },
  {
   "date": "2025-02-01",
   "comptes": [
    {
     "id": "livret-a",
     "valeur": 3350.0
    },
    {
     "id": "ldds",
     "valeur": 1150.0
    },
    {
     "id": "pea",
     "valeur": 4423.28
    },
    {
     "id": "av",
     "valeur": 2704.56
    },
    {
     "id": "pee",
     "valeur": 1879.07
    },
    {
     "id": "crypto",
     "valeur": 824.04
    },
    {
     "id": "voiture",
     "valeur": 9431.6
    }
   ],
   "horsTotal": [],
   "passifs": null,
   "saisis": [
    "livret-a",
    "ldds",
    "pea",
    "av",
    "pee",
    "crypto",
    "voiture"
   ]
  },
  {
   "date": "2025-03-01",
   "comptes": [
    {
     "id": "livret-a",
     "valeur": 3500.0
    },
    {
     "id": "ldds",
     "valeur": 1200.0
    },
    {
     "id": "pea",
     "valeur": 4482.34
    },
    {
     "id": "av",
     "valeur": 2806.62
    },
    {
     "id": "pee",
     "valeur": 1975.44
    },
    {
     "id": "crypto",
     "valeur": 966.58
    },
    {
     "id": "voiture",
     "valeur": 9359.25
    }
   ],
   "horsTotal": [],
   "passifs": null,
   "saisis": [
    "livret-a",
    "ldds",
    "pea",
    "av",
    "pee",
    "crypto",
    "voiture"
   ]
  },
  {
   "date": "2025-04-01",
   "comptes": [
    {
     "id": "livret-a",
     "valeur": 3650.0
    },
    {
     "id": "ldds",
     "valeur": 1250.0
    },
    {
     "id": "pea",
     "valeur": 4896.58
    },
    {
     "id": "av",
     "valeur": 2920.24
    },
    {
     "id": "pee",
     "valeur": 2187.7
    },
    {
     "id": "crypto",
     "valeur": 851.7
    },
    {
     "id": "voiture",
     "valeur": 9290.34
    }
   ],
   "horsTotal": [],
   "passifs": null,
   "saisis": [
    "livret-a",
    "ldds",
    "pea",
    "av",
    "pee",
    "crypto",
    "voiture"
   ]
  },
  {
   "date": "2025-05-01",
   "comptes": [
    {
     "id": "livret-a",
     "valeur": 3800.0
    },
    {
     "id": "ldds",
     "valeur": 1300.0
    },
    {
     "id": "pea",
     "valeur": 5074.28
    },
    {
     "id": "av",
     "valeur": 3002.51
    },
    {
     "id": "pee",
     "valeur": 2370.14
    },
    {
     "id": "crypto",
     "valeur": 917.63
    },
    {
     "id": "voiture",
     "valeur": 9207.5
    }
   ],
   "horsTotal": [],
   "passifs": null,
   "saisis": [
    "livret-a",
    "ldds",
    "pea",
    "av",
    "pee",
    "crypto",
    "voiture"
   ]
  },
  {
   "date": "2025-06-01",
   "comptes": [
    {
     "id": "livret-a",
     "valeur": 3950.0
    },
    {
     "id": "ldds",
     "valeur": 1350.0
    },
    {
     "id": "pea",
     "valeur": 5369.86
    },
    {
     "id": "av",
     "valeur": 3148.08
    },
    {
     "id": "pee",
     "valeur": 2566.85
    },
    {
     "id": "crypto",
     "valeur": 868.01
    },
    {
     "id": "voiture",
     "valeur": 9133.85
    }
   ],
   "horsTotal": [],
   "passifs": null,
   "saisis": [
    "livret-a",
    "ldds",
    "pea",
    "av",
    "pee",
    "crypto",
    "voiture"
   ]
  },
  {
   "date": "2025-07-01",
   "comptes": [
    {
     "id": "livret-a",
     "valeur": 4100.0
    },
    {
     "id": "ldds",
     "valeur": 1400.0
    },
    {
     "id": "compte-usd",
     "valeur": 1600.0
    },
    {
     "id": "pea",
     "valeur": 5505.61
    },
    {
     "id": "av",
     "valeur": 3248.21
    },
    {
     "id": "pee",
     "valeur": 2818.59
    },
    {
     "id": "crypto",
     "valeur": 908.93
    },
    {
     "id": "voiture",
     "valeur": 9052.42
    }
   ],
   "horsTotal": [],
   "passifs": null,
   "saisis": [
    "livret-a",
    "ldds",
    "compte-usd",
    "pea",
    "av",
    "pee",
    "crypto",
    "voiture"
   ]
  },
  {
   "date": "2025-08-01",
   "comptes": [
    {
     "id": "livret-a",
     "valeur": 4250.0
    },
    {
     "id": "ldds",
     "valeur": 1450.0
    },
    {
     "id": "compte-usd",
     "valeur": 1700.0
    },
    {
     "id": "pea",
     "valeur": 5720.67
    },
    {
     "id": "av",
     "valeur": 3401.17
    },
    {
     "id": "pee",
     "valeur": 2894.23
    },
    {
     "id": "crypto",
     "valeur": 1058.91
    },
    {
     "id": "voiture",
     "valeur": 8971.35
    }
   ],
   "horsTotal": [],
   "passifs": null,
   "saisis": [
    "livret-a",
    "ldds",
    "compte-usd",
    "pea",
    "av",
    "pee",
    "crypto",
    "voiture"
   ]
  },
  {
   "date": "2025-09-01",
   "comptes": [
    {
     "id": "livret-a",
     "valeur": 4400.0
    },
    {
     "id": "ldds",
     "valeur": 1500.0
    },
    {
     "id": "compte-usd",
     "valeur": 1800.0
    },
    {
     "id": "pea",
     "valeur": 5960.47
    },
    {
     "id": "av",
     "valeur": 3517.23
    },
    {
     "id": "pee",
     "valeur": 3031.9
    },
    {
     "id": "crypto",
     "valeur": 1083.73
    },
    {
     "id": "voiture",
     "valeur": 8904.21
    }
   ],
   "horsTotal": [],
   "passifs": null,
   "saisis": [
    "livret-a",
    "ldds",
    "compte-usd",
    "pea",
    "av",
    "pee",
    "crypto",
    "voiture"
   ]
  },
  {
   "date": "2025-10-01",
   "comptes": [
    {
     "id": "livret-a",
     "valeur": 4550.0
    },
    {
     "id": "ldds",
     "valeur": 1550.0
    },
    {
     "id": "compte-usd",
     "valeur": 1900.0
    },
    {
     "id": "pea",
     "valeur": 6052.26
    },
    {
     "id": "av",
     "valeur": 3631.08
    },
    {
     "id": "pee",
     "valeur": 3029.66
    },
    {
     "id": "crypto",
     "valeur": 1119.3
    },
    {
     "id": "voiture",
     "valeur": 8841.86
    }
   ],
   "horsTotal": [],
   "passifs": null,
   "saisis": [
    "livret-a",
    "ldds",
    "compte-usd",
    "pea",
    "av",
    "pee",
    "crypto",
    "voiture"
   ]
  },
  {
   "date": "2025-11-01",
   "comptes": [
    {
     "id": "livret-a",
     "valeur": 4700.0
    },
    {
     "id": "ldds",
     "valeur": 1600.0
    },
    {
     "id": "compte-usd",
     "valeur": 2000.0
    },
    {
     "id": "pea",
     "valeur": 6285.64
    },
    {
     "id": "av",
     "valeur": 3674.67
    },
    {
     "id": "pee",
     "valeur": 3195.35
    },
    {
     "id": "crypto",
     "valeur": 1265.83
    },
    {
     "id": "voiture",
     "valeur": 8765.09
    }
   ],
   "horsTotal": [],
   "passifs": null,
   "saisis": [
    "livret-a",
    "ldds",
    "compte-usd",
    "pea",
    "av",
    "pee",
    "crypto",
    "voiture"
   ]
  },
  {
   "date": "2025-12-01",
   "comptes": [
    {
     "id": "livret-a",
     "valeur": 4850.0
    },
    {
     "id": "ldds",
     "valeur": 1650.0
    },
    {
     "id": "compte-usd",
     "valeur": 2100.0
    },
    {
     "id": "pea",
     "valeur": 6552.42
    },
    {
     "id": "av",
     "valeur": 3874.37
    },
    {
     "id": "pee",
     "valeur": 3400.7
    },
    {
     "id": "crypto",
     "valeur": 1427.9
    },
    {
     "id": "voiture",
     "valeur": 8702.01
    }
   ],
   "horsTotal": [],
   "passifs": null,
   "saisis": [
    "livret-a",
    "ldds",
    "compte-usd",
    "pea",
    "av",
    "pee",
    "crypto",
    "voiture"
   ]
  },
  {
   "date": "2026-01-01",
   "comptes": [
    {
     "id": "livret-a",
     "valeur": 5145.5
    },
    {
     "id": "ldds",
     "valeur": 1749.5
    },
    {
     "id": "compte-usd",
     "valeur": 2200.0
    },
    {
     "id": "pea",
     "valeur": 7387.9
    },
    {
     "id": "av",
     "valeur": 3902.49
    },
    {
     "id": "pee",
     "valeur": 3464.55
    },
    {
     "id": "crypto",
     "valeur": 1277.3
    },
    {
     "id": "voiture",
     "valeur": 8630.18
    }
   ],
   "horsTotal": [],
   "passifs": null,
   "saisis": [
    "livret-a",
    "ldds",
    "compte-usd",
    "pea",
    "av",
    "pee",
    "crypto",
    "voiture"
   ]
  },
  {
   "date": "2026-02-01",
   "comptes": [
    {
     "id": "livret-a",
     "valeur": 5295.5
    },
    {
     "id": "ldds",
     "valeur": 1799.5
    },
    {
     "id": "compte-usd",
     "valeur": 2300.0
    },
    {
     "id": "pea",
     "valeur": 7201.04
    },
    {
     "id": "av",
     "valeur": 4025.97
    },
    {
     "id": "pee",
     "valeur": 3655.76
    },
    {
     "id": "crypto",
     "valeur": 1121.41
    },
    {
     "id": "voiture",
     "valeur": 8559.74
    }
   ],
   "horsTotal": [],
   "passifs": null,
   "saisis": [
    "livret-a",
    "ldds",
    "compte-usd",
    "pea",
    "av",
    "pee",
    "crypto",
    "voiture"
   ]
  },
  {
   "date": "2026-03-01",
   "comptes": [
    {
     "id": "livret-a",
     "valeur": 5445.5
    },
    {
     "id": "ldds",
     "valeur": 1849.5
    },
    {
     "id": "compte-usd",
     "valeur": 2400.0
    },
    {
     "id": "pea",
     "valeur": 7459.07
    },
    {
     "id": "av",
     "valeur": 4170.34
    },
    {
     "id": "pee",
     "valeur": 3801.04
    },
    {
     "id": "crypto",
     "valeur": 1218.38
    },
    {
     "id": "voiture",
     "valeur": 8495.18
    }
   ],
   "horsTotal": [],
   "passifs": null,
   "saisis": [
    "livret-a",
    "ldds",
    "compte-usd",
    "pea",
    "av",
    "pee",
    "crypto",
    "voiture"
   ]
  },
  {
   "date": "2026-04-01",
   "comptes": [
    {
     "id": "livret-a",
     "valeur": 5595.5
    },
    {
     "id": "ldds",
     "valeur": 1899.5
    },
    {
     "id": "compte-usd",
     "valeur": 2500.0
    },
    {
     "id": "pea",
     "valeur": 7499.89
    },
    {
     "id": "av",
     "valeur": 4263.42
    },
    {
     "id": "pee",
     "valeur": 3944.12
    },
    {
     "id": "crypto",
     "valeur": 1473.67
    },
    {
     "id": "voiture",
     "valeur": 8434.9
    }
   ],
   "horsTotal": [],
   "passifs": null,
   "saisis": [
    "livret-a",
    "ldds",
    "compte-usd",
    "pea",
    "av",
    "pee",
    "crypto",
    "voiture"
   ]
  },
  {
   "date": "2026-05-01",
   "comptes": [
    {
     "id": "livret-a",
     "valeur": 5745.5
    },
    {
     "id": "ldds",
     "valeur": 1949.5
    },
    {
     "id": "compte-usd",
     "valeur": 2600.0
    },
    {
     "id": "pea",
     "valeur": 7913.51
    },
    {
     "id": "av",
     "valeur": 4403.45
    },
    {
     "id": "pee",
     "valeur": 4051.37
    },
    {
     "id": "crypto",
     "valeur": 1657.34
    },
    {
     "id": "voiture",
     "valeur": 8359.96
    }
   ],
   "horsTotal": [],
   "passifs": null,
   "saisis": [
    "livret-a",
    "ldds",
    "compte-usd",
    "pea",
    "av",
    "pee",
    "crypto",
    "voiture"
   ]
  },
  {
   "date": "2026-06-01",
   "comptes": [
    {
     "id": "livret-a",
     "valeur": 5895.5
    },
    {
     "id": "ldds",
     "valeur": 1999.5
    },
    {
     "id": "compte-usd",
     "valeur": 2700.0
    },
    {
     "id": "pea",
     "valeur": 7922.0
    },
    {
     "id": "av",
     "valeur": 4455.15
    },
    {
     "id": "pee",
     "valeur": 4221.49
    },
    {
     "id": "crypto",
     "valeur": 1650.77
    },
    {
     "id": "voiture",
     "valeur": 8290.9
    }
   ],
   "horsTotal": [],
   "passifs": null,
   "saisis": [
    "livret-a",
    "ldds",
    "compte-usd",
    "pea",
    "av",
    "pee",
    "crypto",
    "voiture"
   ]
  },
  {
   "date": "2026-07-01",
   "comptes": [
    {
     "id": "livret-a",
     "valeur": 6045.5
    },
    {
     "id": "ldds",
     "valeur": 2049.5
    },
    {
     "id": "compte-usd",
     "valeur": 2800.0
    },
    {
     "id": "pea",
     "valeur": 7953.29
    },
    {
     "id": "av",
     "valeur": 4552.07
    },
    {
     "id": "pee",
     "valeur": 4322.17
    },
    {
     "id": "crypto",
     "valeur": 1778.47
    },
    {
     "id": "voiture",
     "valeur": 8225.55
    }
   ],
   "horsTotal": [],
   "passifs": null,
   "saisis": [
    "livret-a",
    "ldds",
    "compte-usd",
    "pea",
    "av",
    "pee",
    "crypto",
    "voiture"
   ]
  },
  {
   "date": "2026-08-01",
   "comptes": [
    {
     "id": "livret-a",
     "valeur": 6195.5
    },
    {
     "id": "ldds",
     "valeur": 2099.5
    },
    {
     "id": "compte-usd",
     "valeur": 2900.0
    },
    {
     "id": "pea",
     "valeur": 8200.11
    },
    {
     "id": "av",
     "valeur": 4592.64
    },
    {
     "id": "pee",
     "valeur": 4334.37
    },
    {
     "id": "crypto",
     "valeur": 2202.2
    },
    {
     "id": "voiture",
     "valeur": 8166.72
    }
   ],
   "horsTotal": [],
   "passifs": null,
   "saisis": [
    "livret-a",
    "ldds",
    "compte-usd",
    "pea",
    "av",
    "pee",
    "crypto",
    "voiture"
   ]
  },
  {
   "date": "2026-09-01",
   "comptes": [
    {
     "id": "livret-a",
     "valeur": 6345.5
    },
    {
     "id": "ldds",
     "valeur": 2149.5
    },
    {
     "id": "compte-usd",
     "valeur": 3000.0
    },
    {
     "id": "pea",
     "valeur": 8113.14
    },
    {
     "id": "av",
     "valeur": 4647.41
    },
    {
     "id": "pee",
     "valeur": 4357.03
    },
    {
     "id": "crypto",
     "valeur": 1913.77
    },
    {
     "id": "voiture",
     "valeur": 8104.4
    }
   ],
   "horsTotal": [],
   "passifs": null,
   "saisis": [
    "livret-a",
    "ldds",
    "compte-usd",
    "pea",
    "av",
    "pee",
    "crypto",
    "voiture"
   ]
  },
  {
   "date": "2026-10-01",
   "comptes": [
    {
     "id": "livret-a",
     "valeur": 6495.5
    },
    {
     "id": "ldds",
     "valeur": 2199.5
    },
    {
     "id": "compte-usd",
     "valeur": 3100.0
    },
    {
     "id": "pea",
     "valeur": 8612.8
    },
    {
     "id": "av",
     "valeur": 4825.45
    },
    {
     "id": "pee",
     "valeur": 4623.76
    },
    {
     "id": "crypto",
     "valeur": 1714.34
    },
    {
     "id": "voiture",
     "valeur": 8033.37
    }
   ],
   "horsTotal": [],
   "passifs": null,
   "saisis": [
    "livret-a",
    "ldds",
    "compte-usd",
    "pea",
    "av",
    "pee",
    "crypto",
    "voiture"
   ]
  },
  {
   "date": "2026-11-01",
   "comptes": [
    {
     "id": "livret-a",
     "valeur": 6645.5
    },
    {
     "id": "ldds",
     "valeur": 2249.5
    },
    {
     "id": "compte-usd",
     "valeur": 3200.0
    },
    {
     "id": "pea",
     "valeur": 8771.23
    },
    {
     "id": "av",
     "valeur": 4916.47
    },
    {
     "id": "pee",
     "valeur": 4758.3
    },
    {
     "id": "crypto",
     "valeur": 1699.8
    },
    {
     "id": "voiture",
     "valeur": 7964.89
    }
   ],
   "horsTotal": [],
   "passifs": null,
   "saisis": [
    "livret-a",
    "ldds",
    "compte-usd",
    "pea",
    "av",
    "pee",
    "crypto",
    "voiture"
   ]
  },
  {
   "date": "2026-12-01",
   "comptes": [
    {
     "id": "livret-a",
     "valeur": 6795.5
    },
    {
     "id": "ldds",
     "valeur": 2299.5
    },
    {
     "id": "compte-usd",
     "valeur": 3300.0
    },
    {
     "id": "pea",
     "valeur": 8778.44
    },
    {
     "id": "av",
     "valeur": 5032.01
    },
    {
     "id": "pee",
     "valeur": 4921.17
    },
    {
     "id": "crypto",
     "valeur": 1656.99
    },
    {
     "id": "voiture",
     "valeur": 7895.97
    }
   ],
   "horsTotal": [],
   "passifs": null,
   "saisis": [
    "livret-a",
    "ldds",
    "compte-usd",
    "pea",
    "av",
    "pee",
    "crypto",
    "voiture"
   ]
  }
 ],
 "mouvements": [
  {
   "date": "2025-02-01",
   "compteId": "av",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2025-02-01",
   "compteId": "crypto",
   "type": "versement",
   "montant": 50
  },
  {
   "date": "2025-02-01",
   "compteId": "ldds",
   "type": "versement",
   "montant": 50
  },
  {
   "date": "2025-02-01",
   "compteId": "livret-a",
   "type": "versement",
   "montant": 150
  },
  {
   "date": "2025-02-01",
   "compteId": "pea",
   "type": "versement",
   "montant": 200
  },
  {
   "date": "2025-02-01",
   "compteId": "pee",
   "type": "versement",
   "montant": 120
  },
  {
   "date": "2025-03-01",
   "compteId": "av",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2025-03-01",
   "compteId": "crypto",
   "type": "versement",
   "montant": 50
  },
  {
   "date": "2025-03-01",
   "compteId": "ldds",
   "type": "versement",
   "montant": 50
  },
  {
   "date": "2025-03-01",
   "compteId": "livret-a",
   "type": "versement",
   "montant": 150
  },
  {
   "date": "2025-03-01",
   "compteId": "pea",
   "type": "versement",
   "montant": 200
  },
  {
   "date": "2025-03-01",
   "compteId": "pee",
   "type": "versement",
   "montant": 120
  },
  {
   "date": "2025-04-01",
   "compteId": "av",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2025-04-01",
   "compteId": "crypto",
   "type": "versement",
   "montant": 50
  },
  {
   "date": "2025-04-01",
   "compteId": "ldds",
   "type": "versement",
   "montant": 50
  },
  {
   "date": "2025-04-01",
   "compteId": "livret-a",
   "type": "versement",
   "montant": 150
  },
  {
   "date": "2025-04-01",
   "compteId": "pea",
   "type": "versement",
   "montant": 200
  },
  {
   "date": "2025-04-01",
   "compteId": "pee",
   "type": "versement",
   "montant": 120
  },
  {
   "date": "2025-05-01",
   "compteId": "av",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2025-05-01",
   "compteId": "crypto",
   "type": "versement",
   "montant": 50
  },
  {
   "date": "2025-05-01",
   "compteId": "ldds",
   "type": "versement",
   "montant": 50
  },
  {
   "date": "2025-05-01",
   "compteId": "livret-a",
   "type": "versement",
   "montant": 150
  },
  {
   "date": "2025-05-01",
   "compteId": "pea",
   "type": "versement",
   "montant": 200
  },
  {
   "date": "2025-05-01",
   "compteId": "pee",
   "type": "versement",
   "montant": 120
  },
  {
   "date": "2025-06-01",
   "compteId": "av",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2025-06-01",
   "compteId": "crypto",
   "type": "versement",
   "montant": 50
  },
  {
   "date": "2025-06-01",
   "compteId": "ldds",
   "type": "versement",
   "montant": 50
  },
  {
   "date": "2025-06-01",
   "compteId": "livret-a",
   "type": "versement",
   "montant": 150
  },
  {
   "date": "2025-06-01",
   "compteId": "pea",
   "type": "versement",
   "montant": 200
  },
  {
   "date": "2025-06-01",
   "compteId": "pee",
   "type": "versement",
   "montant": 120
  },
  {
   "date": "2025-07-01",
   "compteId": "av",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2025-07-01",
   "compteId": "compte-usd",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2025-07-01",
   "compteId": "crypto",
   "type": "versement",
   "montant": 50
  },
  {
   "date": "2025-07-01",
   "compteId": "ldds",
   "type": "versement",
   "montant": 50
  },
  {
   "date": "2025-07-01",
   "compteId": "livret-a",
   "type": "versement",
   "montant": 150
  },
  {
   "date": "2025-07-01",
   "compteId": "pea",
   "type": "versement",
   "montant": 200
  },
  {
   "date": "2025-07-01",
   "compteId": "pee",
   "type": "versement",
   "montant": 120
  },
  {
   "date": "2025-08-01",
   "compteId": "av",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2025-08-01",
   "compteId": "compte-usd",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2025-08-01",
   "compteId": "crypto",
   "type": "versement",
   "montant": 50
  },
  {
   "date": "2025-08-01",
   "compteId": "ldds",
   "type": "versement",
   "montant": 50
  },
  {
   "date": "2025-08-01",
   "compteId": "livret-a",
   "type": "versement",
   "montant": 150
  },
  {
   "date": "2025-08-01",
   "compteId": "pea",
   "type": "versement",
   "montant": 200
  },
  {
   "date": "2025-08-01",
   "compteId": "pee",
   "type": "versement",
   "montant": 120
  },
  {
   "date": "2025-09-01",
   "compteId": "av",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2025-09-01",
   "compteId": "compte-usd",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2025-09-01",
   "compteId": "crypto",
   "type": "versement",
   "montant": 50
  },
  {
   "date": "2025-09-01",
   "compteId": "ldds",
   "type": "versement",
   "montant": 50
  },
  {
   "date": "2025-09-01",
   "compteId": "livret-a",
   "type": "versement",
   "montant": 150
  },
  {
   "date": "2025-09-01",
   "compteId": "pea",
   "type": "versement",
   "montant": 200
  },
  {
   "date": "2025-09-01",
   "compteId": "pee",
   "type": "versement",
   "montant": 120
  },
  {
   "date": "2025-10-01",
   "compteId": "av",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2025-10-01",
   "compteId": "compte-usd",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2025-10-01",
   "compteId": "ldds",
   "type": "versement",
   "montant": 50
  },
  {
   "date": "2025-10-01",
   "compteId": "livret-a",
   "type": "versement",
   "montant": 150
  },
  {
   "date": "2025-10-01",
   "compteId": "pea",
   "type": "versement",
   "montant": 200
  },
  {
   "date": "2025-10-01",
   "compteId": "pee",
   "type": "versement",
   "montant": 120
  },
  {
   "date": "2025-11-01",
   "compteId": "av",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2025-11-01",
   "compteId": "compte-usd",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2025-11-01",
   "compteId": "ldds",
   "type": "versement",
   "montant": 50
  },
  {
   "date": "2025-11-01",
   "compteId": "livret-a",
   "type": "versement",
   "montant": 150
  },
  {
   "date": "2025-11-01",
   "compteId": "pea",
   "type": "versement",
   "montant": 200
  },
  {
   "date": "2025-11-01",
   "compteId": "pee",
   "type": "versement",
   "montant": 120
  },
  {
   "date": "2025-12-01",
   "compteId": "av",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2025-12-01",
   "compteId": "compte-usd",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2025-12-01",
   "compteId": "ldds",
   "type": "versement",
   "montant": 50
  },
  {
   "date": "2025-12-01",
   "compteId": "livret-a",
   "type": "versement",
   "montant": 150
  },
  {
   "date": "2025-12-01",
   "compteId": "pea",
   "type": "versement",
   "montant": 200
  },
  {
   "date": "2025-12-01",
   "compteId": "pee",
   "type": "versement",
   "montant": 120
  },
  {
   "date": "2026-01-01",
   "compteId": "av",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2026-01-01",
   "compteId": "compte-usd",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2026-01-01",
   "compteId": "ldds",
   "type": "interessement",
   "montant": 49.5
  },
  {
   "date": "2026-01-01",
   "compteId": "ldds",
   "type": "versement",
   "montant": 50
  },
  {
   "date": "2026-01-01",
   "compteId": "livret-a",
   "type": "interessement",
   "montant": 145.5
  },
  {
   "date": "2026-01-01",
   "compteId": "livret-a",
   "type": "versement",
   "montant": 150
  },
  {
   "date": "2026-01-01",
   "compteId": "pea",
   "type": "versement",
   "montant": 200
  },
  {
   "date": "2026-01-01",
   "compteId": "pee",
   "type": "versement",
   "montant": 120
  },
  {
   "date": "2026-02-01",
   "compteId": "av",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2026-02-01",
   "compteId": "compte-usd",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2026-02-01",
   "compteId": "ldds",
   "type": "versement",
   "montant": 50
  },
  {
   "date": "2026-02-01",
   "compteId": "livret-a",
   "type": "versement",
   "montant": 150
  },
  {
   "date": "2026-02-01",
   "compteId": "pea",
   "type": "versement",
   "montant": 200
  },
  {
   "date": "2026-02-01",
   "compteId": "pee",
   "type": "versement",
   "montant": 120
  },
  {
   "date": "2026-03-01",
   "compteId": "av",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2026-03-01",
   "compteId": "compte-usd",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2026-03-01",
   "compteId": "ldds",
   "type": "versement",
   "montant": 50
  },
  {
   "date": "2026-03-01",
   "compteId": "livret-a",
   "type": "versement",
   "montant": 150
  },
  {
   "date": "2026-03-01",
   "compteId": "pea",
   "type": "versement",
   "montant": 200
  },
  {
   "date": "2026-03-01",
   "compteId": "pee",
   "type": "versement",
   "montant": 120
  },
  {
   "date": "2026-04-01",
   "compteId": "av",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2026-04-01",
   "compteId": "compte-usd",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2026-04-01",
   "compteId": "ldds",
   "type": "versement",
   "montant": 50
  },
  {
   "date": "2026-04-01",
   "compteId": "livret-a",
   "type": "versement",
   "montant": 150
  },
  {
   "date": "2026-04-01",
   "compteId": "pea",
   "type": "versement",
   "montant": 200
  },
  {
   "date": "2026-04-01",
   "compteId": "pee",
   "type": "versement",
   "montant": 120
  },
  {
   "date": "2026-05-01",
   "compteId": "av",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2026-05-01",
   "compteId": "compte-usd",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2026-05-01",
   "compteId": "ldds",
   "type": "versement",
   "montant": 50
  },
  {
   "date": "2026-05-01",
   "compteId": "livret-a",
   "type": "versement",
   "montant": 150
  },
  {
   "date": "2026-05-01",
   "compteId": "pea",
   "type": "versement",
   "montant": 200
  },
  {
   "date": "2026-05-01",
   "compteId": "pee",
   "type": "versement",
   "montant": 120
  },
  {
   "date": "2026-06-01",
   "compteId": "av",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2026-06-01",
   "compteId": "compte-usd",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2026-06-01",
   "compteId": "ldds",
   "type": "versement",
   "montant": 50
  },
  {
   "date": "2026-06-01",
   "compteId": "livret-a",
   "type": "versement",
   "montant": 150
  },
  {
   "date": "2026-06-01",
   "compteId": "pea",
   "type": "versement",
   "montant": 200
  },
  {
   "date": "2026-06-01",
   "compteId": "pee",
   "type": "versement",
   "montant": 120
  },
  {
   "date": "2026-07-01",
   "compteId": "av",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2026-07-01",
   "compteId": "compte-usd",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2026-07-01",
   "compteId": "ldds",
   "type": "versement",
   "montant": 50
  },
  {
   "date": "2026-07-01",
   "compteId": "livret-a",
   "type": "versement",
   "montant": 150
  },
  {
   "date": "2026-07-01",
   "compteId": "pea",
   "type": "versement",
   "montant": 200
  },
  {
   "date": "2026-07-01",
   "compteId": "pee",
   "type": "versement",
   "montant": 120
  },
  {
   "date": "2026-08-01",
   "compteId": "av",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2026-08-01",
   "compteId": "compte-usd",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2026-08-01",
   "compteId": "ldds",
   "type": "versement",
   "montant": 50
  },
  {
   "date": "2026-08-01",
   "compteId": "livret-a",
   "type": "versement",
   "montant": 150
  },
  {
   "date": "2026-08-01",
   "compteId": "pea",
   "type": "versement",
   "montant": 200
  },
  {
   "date": "2026-08-01",
   "compteId": "pee",
   "type": "versement",
   "montant": 120
  },
  {
   "date": "2026-09-01",
   "compteId": "av",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2026-09-01",
   "compteId": "compte-usd",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2026-09-01",
   "compteId": "ldds",
   "type": "versement",
   "montant": 50
  },
  {
   "date": "2026-09-01",
   "compteId": "livret-a",
   "type": "versement",
   "montant": 150
  },
  {
   "date": "2026-09-01",
   "compteId": "pea",
   "type": "versement",
   "montant": 200
  },
  {
   "date": "2026-09-01",
   "compteId": "pee",
   "type": "versement",
   "montant": 120
  },
  {
   "date": "2026-10-01",
   "compteId": "av",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2026-10-01",
   "compteId": "compte-usd",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2026-10-01",
   "compteId": "ldds",
   "type": "versement",
   "montant": 50
  },
  {
   "date": "2026-10-01",
   "compteId": "livret-a",
   "type": "versement",
   "montant": 150
  },
  {
   "date": "2026-10-01",
   "compteId": "pea",
   "type": "versement",
   "montant": 200
  },
  {
   "date": "2026-10-01",
   "compteId": "pee",
   "type": "versement",
   "montant": 120
  },
  {
   "date": "2026-11-01",
   "compteId": "av",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2026-11-01",
   "compteId": "compte-usd",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2026-11-01",
   "compteId": "ldds",
   "type": "versement",
   "montant": 50
  },
  {
   "date": "2026-11-01",
   "compteId": "livret-a",
   "type": "versement",
   "montant": 150
  },
  {
   "date": "2026-11-01",
   "compteId": "pea",
   "type": "versement",
   "montant": 200
  },
  {
   "date": "2026-11-01",
   "compteId": "pee",
   "type": "versement",
   "montant": 120
  },
  {
   "date": "2026-12-01",
   "compteId": "av",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2026-12-01",
   "compteId": "compte-usd",
   "type": "versement",
   "montant": 100
  },
  {
   "date": "2026-12-01",
   "compteId": "ldds",
   "type": "versement",
   "montant": 50
  },
  {
   "date": "2026-12-01",
   "compteId": "livret-a",
   "type": "versement",
   "montant": 150
  },
  {
   "date": "2026-12-01",
   "compteId": "pea",
   "type": "versement",
   "montant": 200
  },
  {
   "date": "2026-12-01",
   "compteId": "pee",
   "type": "versement",
   "montant": 120
  }
 ],
 "revenus": [
  {
   "annee": 2024,
   "mois": 1,
   "source": "Emploi (exemple)",
   "montant": 1684.9,
   "devise": "EUR",
   "id": "r1"
  },
  {
   "annee": 2024,
   "mois": 2,
   "source": "Emploi (exemple)",
   "montant": 1650.55,
   "devise": "EUR",
   "id": "r2"
  },
  {
   "annee": 2024,
   "mois": 3,
   "source": "Emploi (exemple)",
   "montant": 1668.63,
   "devise": "EUR",
   "id": "r3"
  },
  {
   "annee": 2024,
   "mois": 4,
   "source": "Emploi (exemple)",
   "montant": 1674.81,
   "devise": "EUR",
   "id": "r4"
  },
  {
   "annee": 2024,
   "mois": 5,
   "source": "Emploi (exemple)",
   "montant": 1656.38,
   "devise": "EUR",
   "id": "r5"
  },
  {
   "annee": 2024,
   "mois": 6,
   "source": "Emploi (exemple)",
   "montant": 1654.63,
   "devise": "EUR",
   "id": "r6"
  },
  {
   "annee": 2024,
   "mois": 7,
   "source": "Emploi (exemple)",
   "montant": 1651.63,
   "devise": "EUR",
   "id": "r7"
  },
  {
   "annee": 2024,
   "mois": 8,
   "source": "Emploi (exemple)",
   "montant": 1667.05,
   "devise": "EUR",
   "id": "r8"
  },
  {
   "annee": 2024,
   "mois": 9,
   "source": "Emploi (exemple)",
   "montant": 1678.77,
   "devise": "EUR",
   "id": "r9"
  },
  {
   "annee": 2024,
   "mois": 10,
   "source": "Emploi (exemple)",
   "montant": 1673.26,
   "devise": "EUR",
   "id": "r10"
  },
  {
   "annee": 2024,
   "mois": 11,
   "source": "Emploi (exemple)",
   "montant": 1651.1,
   "devise": "EUR",
   "id": "r11"
  },
  {
   "annee": 2024,
   "mois": 12,
   "source": "Emploi (exemple)",
   "montant": 1670.94,
   "devise": "EUR",
   "id": "r12"
  },
  {
   "annee": 2025,
   "mois": 1,
   "source": "Emploi (exemple)",
   "montant": 1740.81,
   "devise": "EUR",
   "id": "r13"
  },
  {
   "annee": 2025,
   "mois": 2,
   "source": "Emploi (exemple)",
   "montant": 1747.84,
   "devise": "EUR",
   "id": "r14"
  },
  {
   "annee": 2025,
   "mois": 3,
   "source": "Emploi (exemple)",
   "montant": 1728.91,
   "devise": "EUR",
   "id": "r15"
  },
  {
   "annee": 2025,
   "mois": 3,
   "source": "Missions freelance (exemple)",
   "montant": 469.17,
   "devise": "EUR",
   "id": "r16"
  },
  {
   "annee": 2025,
   "mois": 4,
   "source": "Emploi (exemple)",
   "montant": 1756.23,
   "devise": "EUR",
   "id": "r17"
  },
  {
   "annee": 2025,
   "mois": 4,
   "source": "Contrat à l'étranger (exemple)",
   "montant": 938.72,
   "devise": "USD",
   "id": "r18"
  },
  {
   "annee": 2025,
   "mois": 5,
   "source": "Emploi (exemple)",
   "montant": 1737.97,
   "devise": "EUR",
   "id": "r19"
  },
  {
   "annee": 2025,
   "mois": 5,
   "source": "Contrat à l'étranger (exemple)",
   "montant": 1008.69,
   "devise": "USD",
   "id": "r20"
  },
  {
   "annee": 2025,
   "mois": 6,
   "source": "Emploi (exemple)",
   "montant": 1759.29,
   "devise": "EUR",
   "id": "r21"
  },
  {
   "annee": 2025,
   "mois": 6,
   "source": "Missions freelance (exemple)",
   "montant": 438.55,
   "devise": "EUR",
   "id": "r22"
  },
  {
   "annee": 2025,
   "mois": 6,
   "source": "Contrat à l'étranger (exemple)",
   "montant": 945.1,
   "devise": "USD",
   "id": "r23"
  },
  {
   "annee": 2025,
   "mois": 7,
   "source": "Emploi (exemple)",
   "montant": 1756.81,
   "devise": "EUR",
   "id": "r24"
  },
  {
   "annee": 2025,
   "mois": 7,
   "source": "Contrat à l'étranger (exemple)",
   "montant": 1019.28,
   "devise": "USD",
   "id": "r25"
  },
  {
   "annee": 2025,
   "mois": 8,
   "source": "Emploi (exemple)",
   "montant": 1743.23,
   "devise": "EUR",
   "id": "r26"
  },
  {
   "annee": 2025,
   "mois": 8,
   "source": "Contrat à l'étranger (exemple)",
   "montant": 939.21,
   "devise": "USD",
   "id": "r27"
  },
  {
   "annee": 2025,
   "mois": 9,
   "source": "Emploi (exemple)",
   "montant": 1724.17,
   "devise": "EUR",
   "id": "r28"
  },
  {
   "annee": 2025,
   "mois": 9,
   "source": "Missions freelance (exemple)",
   "montant": 318.97,
   "devise": "EUR",
   "id": "r29"
  },
  {
   "annee": 2025,
   "mois": 9,
   "source": "Contrat à l'étranger (exemple)",
   "montant": 938.81,
   "devise": "USD",
   "id": "r30"
  },
  {
   "annee": 2025,
   "mois": 10,
   "source": "Emploi (exemple)",
   "montant": 1747.65,
   "devise": "EUR",
   "id": "r31"
  },
  {
   "annee": 2025,
   "mois": 11,
   "source": "Emploi (exemple)",
   "montant": 1751.92,
   "devise": "EUR",
   "id": "r32"
  },
  {
   "annee": 2025,
   "mois": 12,
   "source": "Emploi (exemple)",
   "montant": 1734.23,
   "devise": "EUR",
   "id": "r33"
  },
  {
   "annee": 2025,
   "mois": 12,
   "source": "Missions freelance (exemple)",
   "montant": 438.83,
   "devise": "EUR",
   "id": "r34"
  },
  {
   "annee": 2026,
   "mois": 1,
   "source": "Emploi (exemple)",
   "montant": 1810.66,
   "devise": "EUR",
   "id": "r35"
  },
  {
   "annee": 2026,
   "mois": 2,
   "source": "Emploi (exemple)",
   "montant": 1822.96,
   "devise": "EUR",
   "id": "r36"
  },
  {
   "annee": 2026,
   "mois": 2,
   "source": "Missions freelance (exemple)",
   "montant": 356.17,
   "devise": "EUR",
   "id": "r37"
  },
  {
   "annee": 2026,
   "mois": 3,
   "source": "Emploi (exemple)",
   "montant": 1816.9,
   "devise": "EUR",
   "id": "r38"
  },
  {
   "annee": 2026,
   "mois": 4,
   "source": "Emploi (exemple)",
   "montant": 1815.23,
   "devise": "EUR",
   "id": "r39"
  },
  {
   "annee": 2026,
   "mois": 5,
   "source": "Emploi (exemple)",
   "montant": 1820.87,
   "devise": "EUR",
   "id": "r40"
  },
  {
   "annee": 2026,
   "mois": 5,
   "source": "Missions freelance (exemple)",
   "montant": 413.92,
   "devise": "EUR",
   "id": "r41"
  },
  {
   "annee": 2026,
   "mois": 6,
   "source": "Emploi (exemple)",
   "montant": 1821.87,
   "devise": "EUR",
   "id": "r42"
  },
  {
   "annee": 2026,
   "mois": 7,
   "source": "Emploi (exemple)",
   "montant": 1839.52,
   "devise": "EUR",
   "id": "r43"
  },
  {
   "annee": 2026,
   "mois": 8,
   "source": "Emploi (exemple)",
   "montant": 1828.04,
   "devise": "EUR",
   "id": "r44"
  },
  {
   "annee": 2026,
   "mois": 8,
   "source": "Missions freelance (exemple)",
   "montant": 494.95,
   "devise": "EUR",
   "id": "r45"
  },
  {
   "annee": 2026,
   "mois": 9,
   "source": "Emploi (exemple)",
   "montant": 1802.6,
   "devise": "EUR",
   "id": "r46"
  },
  {
   "annee": 2026,
   "mois": 10,
   "source": "Emploi (exemple)",
   "montant": 1802.12,
   "devise": "EUR",
   "id": "r47"
  },
  {
   "annee": 2026,
   "mois": 11,
   "source": "Emploi (exemple)",
   "montant": 1803.32,
   "devise": "EUR",
   "id": "r48"
  },
  {
   "annee": 2026,
   "mois": 11,
   "source": "Missions freelance (exemple)",
   "montant": 529.82,
   "devise": "EUR",
   "id": "r49"
  }
 ],
 "objectif": {
  "cible": 60000,
  "mode": "echeance",
  "echeance": "2028-12-31",
  "perimetre": "total"
 },
 "repartitionCible": {
  "livret-a": 15,
  "ldds": 5,
  "compte-usd": 5,
  "pea": 35,
  "av": 15,
  "pee": 10,
  "crypto": 5,
  "voiture": 10
 }
};
