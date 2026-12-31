#!/usr/bin/env python3
"""Relève les magasins d'applications puis fabrique index.html.

    python outils/maj.py            relève les magasins et refait la page
    python outils/maj.py --local    refait la page sans aller sur Internet

Une appli = un fichier dans applis/. Rien d'autre à toucher.
"""
import datetime, html, json, pathlib, re, sys, time, unicodedata, urllib.error, urllib.parse, urllib.request

RACINE = pathlib.Path(__file__).resolve().parent.parent
ETATS = RACINE / "applis" / "etats" / "etats.json"
MOIS = "janvier février mars avril mai juin juillet août septembre octobre novembre décembre".split()
LIEN = {
    "microsoft": "https://apps.microsoft.com/detail/{}",
    "google": "https://play.google.com/store/apps/details?id={}",
}
e = lambda t: html.escape(str(t), quote=True)


def lire(url):
    """Contenu de la page, ou None si le magasin répond qu'elle n'existe pas."""
    demande = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (portfolio)", "Accept-Language": "fr"})
    for reste in (3, 2, 1, 0):  # l'App Store refuse parfois une demande au hasard : on insiste un peu
        try:
            with urllib.request.urlopen(demande, timeout=25) as r:
                return r.read().decode("utf-8", "replace")
        except urllib.error.HTTPError as err:
            if err.code == 404:
                return None
            if not reste:
                raise
        except OSError:
            if not reste:
                raise
        time.sleep(3)


def simple(t):
    return unicodedata.normalize("NFKD", t).encode("ascii", "ignore").decode().lower()


def microsoft(b):
    page = lire(f"https://storeedgefd.dsx.mp.microsoft.com/v9.0/products/{b['id']}?market=FR&locale=fr-fr&deviceFamily=Windows.Desktop")
    if page is None:
        return None
    p = json.loads(page)
    p = p.get("Payload", p)
    if not p.get("ProductId"):
        raise ValueError("fiche Microsoft illisible")
    return {"url": LIEN["microsoft"].format(b["id"]), "date": (p.get("LastUpdateDateUtc") or "")[:10], "version": p.get("Version") or ""}


def google(b):
    page = lire(LIEN["google"].format(b["id"]) + "&hl=fr&gl=FR")
    if page is None:
        return None
    if b["id"] not in page or 'property="og:title"' not in page:
        raise ValueError("fiche Google illisible")
    v = re.search(r'\[\[\["(\d+(?:\.\d+)+)"\]\]', page)
    return {"url": LIEN["google"].format(b["id"]), "date": "", "version": v[1] if v else ""}


def apple(b):
    if "id" in b:
        q = "lookup?" + urllib.parse.urlencode({"bundleId": b["id"], "country": "fr"})
    else:
        q = "search?" + urllib.parse.urlencode({"term": b["recherche"], "country": "fr", "entity": "software"})
    for r in json.loads(lire("https://itunes.apple.com/" + q) or "{}").get("results", []):
        if "id" in b or (simple(r["trackName"]).startswith(simple(b["recherche"])) and "dakiche" in simple(r["sellerName"])):
            return {"url": r["trackViewUrl"].split("?")[0], "date": r.get("currentVersionReleaseDate", "")[:10], "version": r.get("version", "")}
    return None


def relever(applis, etats, aujourd_hui):
    for a in applis:
        for b in a["boutiques"]:
            if b.get("source"):  # numéro de la version en cours, lu dans le code public
                try:
                    v = re.search(b["source"]["motif"], lire(b["source"]["url"]) or "")
                    if v:
                        etats["source:" + b["source"]["url"]] = {"version": v[1]}
                except Exception as err:
                    print(f"::warning::{a['nom']} / version en cours : {err}")
            if b["type"] == "manuel":
                continue
            cle = f"{b['type']}:{b.get('id') or b['recherche']}"
            avant = etats.get(cle, {})
            try:
                vu = {"microsoft": microsoft, "google": google, "apple": apple}[b["type"]](b)
            except Exception as err:  # magasin en panne : on garde le dernier état connu
                print(f"::warning::{a['nom']} / {b['nom']} : {err}")
                continue
            if vu:
                if not vu["date"]:  # Google ne donne pas la date : c'est celle du jour où la version change
                    neuve = avant and (vu["version"] != avant.get("version") or not avant.get("en_ligne"))
                    vu["date"] = aujourd_hui if neuve else avant.get("date", "")
                etats[cle] = {"en_ligne": True, **vu}
            else:  # une absence isolée ne retire pas une appli déjà en ligne
                absences = avant.get("absences", 0) + 1
                if avant.get("en_ligne") and absences < 3:
                    etats[cle] = {**avant, "absences": absences}
                else:
                    etats[cle] = {"en_ligne": False}
            print(f"{a['nom']:24}{b['nom']:10}{'en ligne' if etats[cle].get('en_ligne') else 'absente'}  {etats[cle].get('version', '')}")


def date_fr(d):
    a, m, j = map(int, d.split("-"))
    return f"{'1er' if j == 1 else j} {MOIS[m - 1]} {a}"


ETAPES = ["Conception", "Développement", "Essais", "En ligne"]
ident = lambda a: re.sub("[^a-z0-9]+", "-", simple(a["nom"]))


def suivi(b, etats):
    """Où en est une appli sur une plateforme : (étape de 1 à 4, texte court, adresse de la fiche ou None)."""
    etat = etats.get(f"{b['type']}:{b.get('id') or b.get('recherche')}", {})
    if etat.get("en_ligne"):
        return 4, f"Version {etat['version']}" if etat.get("version") else "En ligne", etat["url"], etat.get("date")
    v = etats.get("source:" + b["source"]["url"], {}).get("version") if b.get("source") else None
    texte = b.get("statut") or b.get("attente") or "Bientôt"
    return b.get("etape", 2), texte.replace("{v}", v) if v else re.sub(r"Version \{v\} en (.)", lambda m: "En " + m[1], texte), None, None


def boutique(b, etats):
    n, texte, url, date = suivi(b, etats)
    if url:
        detail = f"En ligne, {date_fr(date)}" if date else texte
        return f'<li><a href="{e(url)}"><b>{e(b["nom"])}</b><span>{e(detail)}</span></a></li>'
    return f'<li><div><b>{e(b["nom"])}</b><span>{e(texte)}</span></div></li>'


def raccourci(a, etats):
    """La ligne de l'appli sous le nom, à l'accueil."""
    suivis = [(b["nom"], *suivi(b, etats)) for b in a["boutiques"]]
    en_ligne = [s[0] for s in suivis if s[1] == 4]
    etat = "En ligne sur " + " et ".join(en_ligne) if en_ligne else suivis[0][2]
    return f'<li><a href="#{ident(a)}"><b>{e(a["nom"])}</b><span class="{"oui" if en_ligne else "non"}">{e(etat)}</span></a></li>'


def avancement(a, etats):
    """La ligne de l'appli dans le tableau d'avancement."""
    pistes = ""
    for b in a["boutiques"]:
        n, texte, url, date = suivi(b, etats)
        if date:
            texte = f"Mise à jour le {date_fr(date)}"
        crans = "".join(f'<i class="{"fait" if i < n or n == 4 else "ici" if i == n else ""}"></i>' for i in range(1, 5))
        pistes += f'<li class="n{n}"><b>{e(b["nom"])}</b><span class="crans" role="img" aria-label="{ETAPES[n - 1]}, étape {n} sur 4">{crans}</span><span class="ou"><strong>{ETAPES[n - 1]}</strong>{"" if simple(texte).endswith(simple(ETAPES[n - 1])) else f"<small>{e(texte)}</small>"}</span></li>'
    return f'''<article class="projet" style="--app:{e(a["couleurs"]["fond"])}"><div class="qui"><h3><a href="#{ident(a)}">{e(a["nom"])}</a></h3><p>{e(a.get("genre", ""))}</p></div>
<ul class="pistes">{pistes}</ul>
<p class="chantier">{e(a.get("chantier", ""))}</p></article>'''


def section(a, etats, i):
    c, fonctions = a["couleurs"], a.get("fonctions", [])
    donnees = {"nom": a["nom"], "fond": c["fond"], "appareil": a.get("appareil", "telephone"), "effet": a.get("effet", "glisse"),
               "ecrans": [f["ecran"] for f in fonctions] or a.get("ecrans") or ([a["image"]] if a.get("image") else []),
               "tons": [[f["fond"], f["encre"]] for f in fonctions]}
    rendu = a.get("rendu") or a.get("image") or (donnees["ecrans"] or [None])[0]
    image = f'<img src="{e(rendu)}" alt="{e(a["nom"])}, à l’écran" loading="lazy">' if rendu and (RACINE / rendu).exists() else ""
    icone = f'<img class="icone" src="{e(a["icone"])}" alt="" width="56" height="56">' if a.get("icone") else ""
    if fonctions:
        detail = '<ul class="fonctions">' + "".join(f'<li{" class=ici" if not k else ""}><button type="button">{e(f["nom"])}</button><span>{e(f["texte"])}</span></li>' for k, f in enumerate(fonctions)) + "</ul>"
    else:
        detail = '<ul class="points">' + "".join(f"<li>{e(p)}</li>" for p in a.get("points", [])) + "</ul>"
    liens = "".join(f'<a href="{e(l["url"])}">{e(l["nom"])}</a>' for l in a.get("liens", []))
    legende = f'<p class="legende">{e(a["legende"])}</p>' if a.get("legende") else ""
    return f"""<article class="appli {'pair' if i % 2 else ''}" id="{ident(a)}" data-appli="{e(json.dumps(donnees, ensure_ascii=False))}" style="--fond:{e(c['fond'])};--encre:{e(c['encre'])};--n:{len(a['nom'])};--durees:{max(1, len(fonctions))}">
<h2 class="geant">{e(a['nom'])}</h2>
<div class="fiche"><div class="dit"><p class="accroche">{icone}{e(a['accroche'])}</p><p class="texte">{e(a['texte'])}</p>
{detail}
<ul class="boutiques">{''.join(boutique(b, etats) for b in a['boutiques'])}</ul>
{f'<p class="liens">{liens}</p>' if liens else ''}</div>
<figure class="rendu">{image}</figure>{legende}</div></article>"""


def principal():
    applis = [json.loads(f.read_text("utf-8")) for f in sorted((RACINE / "applis").glob("*.json"), key=lambda f: int(re.match(r"\d+", f.name)[0]))]
    etats = json.loads(ETATS.read_text("utf-8")) if ETATS.exists() else {}
    if "--local" not in sys.argv:
        relever(applis, etats, datetime.datetime.now(datetime.timezone.utc).date().isoformat())
        ETATS.parent.mkdir(exist_ok=True)
        ETATS.write_text(json.dumps(etats, ensure_ascii=False, indent=1, sort_keys=True) + "\n", "utf-8")
    page = (RACINE / "modele" / "page.html").read_text("utf-8")
    for marque, morceaux in {
        "<!--LISTE-->": [raccourci(a, etats) for a in applis],
        "<!--AVANCEMENT-->": [avancement(a, etats) for a in applis],
        "<!--APPLIS-->": [section(a, etats, i) for i, a in enumerate(applis)],
    }.items():
        assert page.count(marque) == 1, marque
        page = page.replace(marque, "\n".join(morceaux))
    (RACINE / "index.html").write_text(page, "utf-8")
    print(f"index.html : {len(applis)} applis")


if __name__ == "__main__":
    principal()
