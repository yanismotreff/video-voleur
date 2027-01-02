#!/usr/bin/env python3
"""Carnet des vidéos. Le fichier est gardé dans le dépôt : histoires/carnet.json (ou variable CARNET).
  carnet.py theme                              tire le prochain thème
  carnet.py ajoute "Titre" "Thème" "Question"  note une vidéo finie
  carnet.py vues "Titre" 1500 [commentaires]   note ses résultats
  carnet.py bilan                              résume ce qui marche
"""
import datetime, json, os, pathlib, random, statistics as st, sys

F = pathlib.Path(os.environ.get("CARNET", "histoires/carnet.json"))
REF = pathlib.Path(__file__).resolve().parent.parent / "references/themes.json"
THEMES = [t["nom"] for t in json.loads(REF.read_text("utf8"))["themes"]]


def lire():
    return json.loads(F.read_text("utf8")) if F.exists() else []


def ecrire(c):
    F.parent.mkdir(parents=True, exist_ok=True)
    F.write_text(json.dumps(c, ensure_ascii=False, indent=1), "utf8")


def poids(c):
    """Égalité jusqu'à 6 vidéos notées, puis plus de chances aux thèmes qui marchent. Jamais zéro."""
    v = [x for x in c if x.get("vues") is not None]
    if len(v) < 6:
        return {t: 1.0 for t in THEMES}
    m = max(1, st.median(x["vues"] for x in v))
    p = {}
    for t in THEMES:
        r = [min(4, x["vues"] / m) for x in v if x["theme"] == t]
        p[t] = max(0.4, min(2.5, (sum(r) + 2) / (len(r) + 2)))  # prudent tant qu'il y a peu de vidéos
    return p


def main(a):
    c = lire()
    if a[:1] == ["theme"]:
        p = poids(c)
        recents = [x["theme"] for x in c[-2:]]
        libres = [t for t in THEMES if t not in recents]
        print(random.choices(libres, [p[t] for t in libres])[0])
    elif a[:1] == ["ajoute"] and len(a) == 4:
        if a[2] not in THEMES:
            sys.exit("Thème inconnu. Choix : " + ", ".join(THEMES))
        if any(x["titre"].lower() == a[1].lower() for x in c):
            sys.exit("Ce titre est déjà dans le carnet.")
        c.append({"date": datetime.date.today().isoformat(), "titre": a[1], "theme": a[2],
                  "question": a[3], "vues": None, "commentaires": None})
        ecrire(c)
        print("noté")
    elif a[:1] == ["vues"] and len(a) in (3, 4):
        r = [x for x in c if x["titre"].lower() == a[1].lower()] or [x for x in c if a[1].lower() in x["titre"].lower()]
        if len(r) != 1:
            sys.exit(f"{len(r)} vidéos correspondent. Titres : " + ", ".join(x["titre"] for x in (r or c)))
        r[0]["vues"] = int(a[2])
        if len(a) == 4:
            r[0]["commentaires"] = int(a[3])
        ecrire(c)
        print("noté :", r[0]["titre"])
    elif a[:1] == ["bilan"]:
        v = [x for x in c if x.get("vues") is not None]
        p = poids(c)
        print(f"{len(c)} vidéos, {len(v)} avec leurs vues")
        for t in sorted(THEMES, key=lambda t: -p[t]):
            r = [x["vues"] for x in v if x["theme"] == t]
            print(f"- {t} : " + (f"{len(r)} vidéo(s), {round(st.mean(r))} vues en moyenne" if r else "pas encore de résultat"))
        if len(v) < 6:
            print("Trop tôt pour conclure : il faut au moins 6 vidéos avec leurs vues.")
    else:
        sys.exit(__doc__)


main(sys.argv[1:])
