"""Registre des défauts : vérifie docs/defects.toml et en génère la page lisible, docs/defects.md.

Chaque défaut réel (code, configuration, outil, façon de travailler) y a une fiche : identifiant stable DEF-NNN,
date, type, étiquettes, gravité, statut, constat, cause, solution, résultat, preuve (le test ou le contrôle qui
l'empêche de revenir) et, s'il y en a une, la leçon. Le script échoue si une fiche est incomplète, si une valeur
sort des listes ci-dessous, si une preuve désigne un fichier absent ou si un lien vise une fonctionnalité
inconnue du catalogue : le registre reste une base de connaissance fiable.

Repris de claude-agents (même format dans chaque dépôt), rendu autonome : ce dépôt n'a pas d'autre outil Python.
Si la page générée n'était pas à jour, il la régénère et échoue, pour qu'elle parte dans le commit.

  uv run --no-project --python 3.13 python tools/build_defects.py
"""

import datetime
import re
import sys
import tomllib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

SOURCE = ROOT / "docs" / "defects.toml"
PAGE = ROOT / "docs" / "defects.md"
TYPES = ("code", "configuration", "contenu", "outil", "environnement", "tiers", "processus")
SEVERITIES = ("bloquant", "majeur", "mineur")
STATUSES = {"résolu": "✓", "contourné": "↷", "ouvert": "○"}  # le symbole accompagne le libellé, jamais seul
TAGS = ("accessibilite", "amont", "export", "lecture", "rendu", "theme")
REQUIRED = ("id", "date", "titre", "type", "etiquettes", "gravite", "statut", "constat", "cause", "solution")
REQUIRED += ("resultat", "preuve")
OPTIONAL = ("lecon", "liens", "reconstitue")
MANUAL_PROOF = ("Manuel :", "Règle :")  # preuve sans fichier : dite et motivée, comme au catalogue
FEATURE_ID = re.compile(r"^[A-Z0-9]+-\d+$")
COMMIT = re.compile(r"^[0-9a-f]{7,40}$")


def check_values(defect, number, previous_date):
    """Identifiant, date et valeurs prises dans les listes fixées."""
    problems = []
    if defect["id"] != f"DEF-{number:03d}":
        problems.append(f"identifiant attendu DEF-{number:03d} (les fiches se suivent, sans trou)")
    if not isinstance(defect["date"], datetime.date) or defect["date"] > datetime.date.today():
        problems.append("date absente du calendrier ou dans le futur")
    elif previous_date and defect["date"] < previous_date:
        problems.append("date antérieure à la fiche précédente (les fiches sont dans l'ordre)")
    for key, allowed in (("type", TYPES), ("gravite", SEVERITIES), ("statut", STATUSES)):
        if defect[key] not in allowed:
            problems.append(f"{key} « {defect[key]} » hors de la liste : {', '.join(allowed)}")
    unknown = [tag for tag in defect["etiquettes"] if tag not in TAGS]
    return problems + [f"étiquette « {tag} » hors de la liste (TAGS)" for tag in unknown]


def check_references(defect, features):
    """Preuves (fichiers présents, ou preuve manuelle dite) et liens (commit ou fonctionnalité connue)."""
    problems = []
    for proof in defect["preuve"]:
        if not proof.startswith(MANUAL_PROOF) and not (ROOT / proof).exists():
            problems.append(f"preuve « {proof} » : fichier introuvable")
    if not defect["preuve"] and defect["statut"] != "ouvert":
        problems.append("aucune preuve : un défaut réglé a son test, son contrôle ou sa règle")
    for link in defect.get("liens", []):
        if not COMMIT.match(link) and link not in features:
            problems.append(f"lien « {link} » : ni commit, ni fonctionnalité du catalogue")
    return problems


def check(defect, number, previous_date, features):
    """Ce qui ne va pas dans une fiche (liste vide si elle est complète et cohérente)."""
    name = defect.get("id", f"fiche n° {number}")
    problems = [f"champ « {key} » manquant" for key in REQUIRED if key not in defect]
    problems += [f"champ « {key} » inconnu" for key in defect if key not in REQUIRED + OPTIONAL]
    if not problems:
        problems = check_values(defect, number, previous_date) + check_references(defect, features)
    return [f"{name} : {problem}" for problem in problems]


def status_label(defect):
    """« ✓ résolu » : le symbole et le libellé ensemble."""
    return f"{STATUSES[defect['statut']]} {defect['statut']}"


def card(defect):
    """La fiche d'un défaut, en Markdown."""
    meta = [
        f"`{defect['date']}`",
        defect["type"],
        defect["gravite"],
        status_label(defect),
    ]
    meta.append("étiquettes : " + ", ".join(f"`{tag}`" for tag in defect["etiquettes"]))
    meta += ["*reconstitué après coup*"] if defect.get("reconstitue") else []
    proofs = ", ".join(p if p.startswith(MANUAL_PROOF) else f"`{p}`" for p in defect["preuve"]) or "à couvrir"
    links = ", ".join(f"`{link}`" if COMMIT.match(link) else link for link in defect.get("liens", []))
    fields = [("Constat", defect["constat"]), ("Cause", defect["cause"]), ("Solution", defect["solution"])]
    fields += [("Résultat", defect["resultat"]), ("Leçon", defect.get("lecon")), ("Preuve", proofs)]
    fields += [("Liens", links)]
    lines = [f'<a id="{defect["id"].lower()}"></a>', f"### {defect['id']} · {defect['titre']}", "", " · ".join(meta)]
    return lines + [""] + [f"- **{label}** : {text}" for label, text in fields if text] + [""]


def page(defects):
    """La page entière : présentation, index, puis une fiche par défaut."""
    totals = {status: sum(d["statut"] == status for d in defects) for status in STATUSES}
    counts = ", ".join(f"{n} {status}{'s' if n > 1 else ''}" for status, n in totals.items())
    lines = [
        "<!-- Fichier généré par tools/build_defects.py depuis docs/defects.toml : ne pas modifier à la main. -->",
        "# Registre des défauts",
        "",
        "[← Catalogue](features.md) · Source : [defects.toml](defects.toml) · Pourquoi : [decisions.md](decisions.md)",
        "",
        "Ce qui a cassé, pourquoi, comment c'est réglé, et ce qui l'empêche de revenir. Une fiche par défaut réel",
        "(code, configuration, outil ou façon de travailler) ; pas les retouches de forme ni ce qu'un garde-fou a",
        f"arrêté comme prévu. **{len(defects)} défauts** : {counts}.",
        "",
        f"Types : {', '.join(TYPES)}. Étiquettes : {', '.join(TAGS)}.",
        "",
        "## Index",
        "",
        "| ID | Date | Défaut | Type | Gravité | Statut |",
        "|---|---|---|---|---|---|",
    ]
    for d in defects:
        cells = (f"[{d['id']}](#{d['id'].lower()})", str(d["date"]), d["titre"], d["type"], d["gravite"])
        lines.append("| " + " | ".join(cells + (status_label(d),)) + " |")
    lines += ["", "## Fiches", ""]
    for defect in defects:
        lines += card(defect)
    return "\n".join(lines)


def main():
    defects = tomllib.loads(SOURCE.read_text(encoding="utf-8")).get("defaut", [])
    rows = (ROOT / "docs" / "features.md").read_text(encoding="utf-8").split("\n")
    features = {row.split("|")[1].strip() for row in rows if row.startswith("| ")}
    features = {name for name in features if FEATURE_ID.match(name)}
    problems, previous = [], None
    for number, defect in enumerate(defects, start=1):
        problems += check(defect, number, previous, features)
        previous = defect.get("date") if isinstance(defect.get("date"), datetime.date) else previous
    if not problems and (not PAGE.exists() or PAGE.read_text(encoding="utf-8") != page(defects)):
        PAGE.write_text(page(defects), encoding="utf-8", newline="\n")  # écrite seulement si elle change
        problems.append("docs/defects.md n'était pas à jour : régénérée, ajoutez-la au commit")
    for problem in problems:
        print(f"✗ {problem}")
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")  # type: ignore[attr-defined]
    main()
