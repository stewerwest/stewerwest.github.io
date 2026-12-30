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


def boutique(b, etats):
    etat = etats.get(f"{b['type']}:{b.get('id') or b.get('recherche')}", {})
    if etat.get("en_ligne"):
        detail = "Disponible"
        if etat.get("version"):
            detail += f", version {etat['version']}"
        if etat.get("date"):
            detail += f"<br>Mise à jour le {date_fr(etat['date'])}"
        return f'<li><a href="{e(etat["url"])}"><b>{e(b["nom"])}</b><span>{detail}</span></a></li>'
    return f'<li><div><b>{e(b["nom"])}</b><span>{e(b.get("statut") or b.get("attente") or "Bientôt")}</span></div></li>'


def section(a, etats, i):
    scene = RACINE / "modele" / "scenes" / f"{a.get('scene', '')}.html"
    if a.get("scene") and scene.exists():
        image = scene.read_text("utf-8")
    elif a.get("image"):
        image = f'<img class="simple" src="{e(a["image"])}" alt="" loading="lazy">'
    else:
        image = f'<p class="initiale" aria-hidden="true">{e(a["nom"][0])}</p>'
    c = a["couleurs"]
    legende = f'<figcaption>{e(a["legende"])}</figcaption>' if a.get("legende") else ""
    liens = "".join(f'<a href="{e(l["url"])}">{e(l["nom"])}</a>' for l in a["liens"])
    return f"""<article class="bande appli {'pair' if i % 2 else ''}" id="{e(re.sub('[^a-z0-9]+', '-', simple(a['nom'])))}" style="--fond:{e(c['fond'])};--encre:{e(c['encre'])};--fil:{e(c['fil'])}">
<div class="dans">
<div class="dit"><h3>{e(a['nom'])}</h3><p class="accroche">{e(a['accroche'])}</p><p>{e(a['texte'])}</p>
<ul class="points">{''.join(f'<li>{e(p)}</li>' for p in a['points'])}</ul>
<ul class="boutiques">{''.join(boutique(b, etats) for b in a['boutiques'])}</ul>
{f'<p class="liens">{liens}</p>' if liens else ''}</div>
<figure class="scene">{image}{legende}</figure>
</div></article>"""


def principal():
    applis = [json.loads(f.read_text("utf-8")) for f in sorted((RACINE / "applis").glob("*.json"), key=lambda f: int(re.match(r"\d+", f.name)[0]))]
    etats = json.loads(ETATS.read_text("utf-8")) if ETATS.exists() else {}
    if "--local" not in sys.argv:
        relever(applis, etats, datetime.datetime.now(datetime.timezone.utc).date().isoformat())
        ETATS.parent.mkdir(exist_ok=True)
        ETATS.write_text(json.dumps(etats, ensure_ascii=False, indent=1, sort_keys=True) + "\n", "utf-8")
    page = (RACINE / "modele" / "page.html").read_text("utf-8")
    assert page.count("<!--APPLIS-->") == 1
    page = page.replace("<!--APPLIS-->", "\n".join(section(a, etats, i) for i, a in enumerate(applis)))
    (RACINE / "index.html").write_text(page, "utf-8")
    print(f"index.html : {len(applis)} applis")


if __name__ == "__main__":
    principal()
