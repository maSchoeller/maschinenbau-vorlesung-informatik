"""bauteil3d - einfache 3D-Bauteile als Dreiecksnetz (Mesh).

Läuft im Browser (Pyodide) und in normalem Python; nutzt nur die Standardbibliothek.

Ein Bauteil ist innen ein Dictionary (Dreiecksnetz):
    {"name": "Flansch", "vertices": [[x, y, z], ...], "faces": [[i, j, k], ...]}
Nach außen zeigt es sich kurz mit Herkunft und Maßen, siehe Klasse Bauteil.
Einheiten: Millimeter. Die Bauteilachse ist die z-Achse, das Bauteil beginnt bei z = 0.
Die Dreiecke sind geschlossen (jede Kante gehört zu genau zwei Dreiecken) und so
angeordnet, dass die Flächennormalen nach außen zeigen (Volumen positiv).
"""
import json
import math

__all__ = ["quader", "zylinder", "ring", "welle", "flansch", "setze", "verschiebe", "vereinige", "zeige", "abmessungen", "volumen"]

_NACHKOMMA = 4


def _z(x):
    """Zahl zum Lesen: 20.0 -> 20, 12.50 -> 12.5"""
    return ("%.2f" % x).rstrip("0").rstrip(".") if isinstance(x, (int, float)) else str(x)


class Bauteil(dict):
    """Dreiecksnetz mit Herkunft: plan sagt in einem Satz, wie es entstanden ist."""

    plan = ""

    def __repr__(self):
        try:
            masse = " × ".join(_z(m) for m in abmessungen(self)) + " mm"
        except (KeyError, ValueError, TypeError):
            return "Bauteil"
        return "Bauteil(%s, %s)" % (self.plan or self.get("name", "Bauteil"), masse)


def _mit_plan(teil, plan):
    teil.plan = plan
    return teil


# ---------------------------------------------------------------- Hilfsfunktionen

def _mesh(name, vertices, faces):
    return Bauteil(
        name=name,
        vertices=[[round(c, _NACHKOMMA) for c in v] for v in vertices],
        faces=[list(f) for f in faces],
    )


def volumen(mesh):
    """Volumen in mm^3 (Summe der vorzeichenbehafteten Tetraeder zum Ursprung)."""
    v = mesh["vertices"]
    summe = 0.0
    for i, j, k in mesh["faces"]:
        a, b, c = v[i], v[j], v[k]
        summe += (a[0] * (b[1] * c[2] - b[2] * c[1])
                  - a[1] * (b[0] * c[2] - b[2] * c[0])
                  + a[2] * (b[0] * c[1] - b[1] * c[0]))
    return summe / 6.0


def abmessungen(mesh):
    """Bounding Box: (Breite x, Tiefe y, Höhe z) in mm."""
    v = mesh["vertices"]
    return tuple(max(p[a] for p in v) - min(p[a] for p in v) for a in range(3))


def _rotation(name, profil, segmente):
    """Dreht ein geschlossenes Profil [(r, z), ...] um die z-Achse.
    Punkte mit r = 0 liegen auf der Achse."""
    if segmente < 3:
        raise ValueError("segmente muss mindestens 3 sein")
    verts, index = [], {}

    def punkt(k, i):
        r, z = profil[k]
        schluessel = (k, 0) if r == 0 else (k, i % segmente)
        if schluessel not in index:
            w = 2 * math.pi * (i % segmente) / segmente
            index[schluessel] = len(verts)
            verts.append([r * math.cos(w), r * math.sin(w), z])
        return index[schluessel]

    faces = []
    n = len(profil)
    for p in range(n):
        q = (p + 1) % n
        rp, rq = profil[p][0], profil[q][0]
        if rp == 0 and rq == 0:
            continue
        for i in range(segmente):
            a, b = punkt(p, i), punkt(q, i)
            c, d = punkt(q, i + 1), punkt(p, i + 1)
            if rp == 0:
                faces.append([a, b, c])
            elif rq == 0:
                faces.append([a, b, d])
            else:
                faces.append([a, b, c])
                faces.append([a, c, d])
    mesh = _mesh(name, verts, faces)
    if volumen(mesh) < 0:
        mesh["faces"] = [[f[0], f[2], f[1]] for f in mesh["faces"]]
    return mesh


# ---------------------------------------------------------------- Bauteile

def quader(breite, tiefe, hoehe):
    """Quader, mittig auf x und y wie der Zylinder, von z = 0 bis z = hoehe."""
    if breite <= 0 or tiefe <= 0 or hoehe <= 0:
        raise ValueError("Breite, Tiefe und Höhe müssen größer als 0 sein")
    b, t = breite / 2, tiefe / 2
    ecken = [[x, y, z] for z in (0, hoehe) for x, y in ((-b, -t), (b, -t), (b, t), (-b, t))]
    flaechen = [[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4],
                [1, 2, 6], [1, 6, 5], [2, 3, 7], [2, 7, 6], [3, 0, 4], [3, 4, 7]]
    return _mit_plan(_mesh("Quader", ecken, flaechen),
                     "Quader, %s × %s, Höhe %s" % (_z(breite), _z(tiefe), _z(hoehe)))


def zylinder(d, l, segmente=48):
    """Vollzylinder: Durchmesser d, Länge l (Achse z, von 0 bis l)."""
    if d <= 0 or l <= 0:
        raise ValueError("d und l müssen positiv sein")
    r = d / 2
    return _mit_plan(_rotation("Zylinder", [(0, 0), (r, 0), (r, l), (0, l)], segmente),
                     "Zylinder, Durchmesser %s, Länge %s" % (_z(d), _z(l)))


def ring(d_aussen, d_innen, l, segmente=48):
    """Hohlzylinder (Buchse): Außen-, Innendurchmesser, Länge."""
    if not 0 < d_innen < d_aussen or l <= 0:
        raise ValueError("Es muss 0 < d_innen < d_aussen und l > 0 gelten")
    ra, ri = d_aussen / 2, d_innen / 2
    return _mit_plan(_rotation("Ring", [(ri, 0), (ra, 0), (ra, l), (ri, l)], segmente),
                     "Ring, außen %s, innen %s, Länge %s" % (_z(d_aussen), _z(d_innen), _z(l)))


def welle(absaetze, segmente=48):
    """Gestufte Welle aus einer Liste von (Durchmesser, Länge), von unten nach oben."""
    if not absaetze:
        raise ValueError("absaetze darf nicht leer sein")
    profil = [(0, 0)]
    z = 0.0
    for d, laenge in absaetze:
        if d <= 0 or laenge <= 0:
            raise ValueError("Durchmesser und Länge müssen positiv sein")
        r = d / 2
        profil.append((r, z))
        z += laenge
        profil.append((r, z))
    profil.append((0, z))
    return _mit_plan(_rotation("Welle", profil, segmente),
                     "Welle mit %d %s" % (len(absaetze), "Absatz" if len(absaetze) == 1 else "Absätzen"))


# --- Flansch: Querschnitt (Kreisring mit Löchern) triangulieren und extrudieren

def _schneidet(p1, p2, q1, q2):
    """Echter Schnitt zweier Strecken (gemeinsame Endpunkte zählen nicht)."""
    def o(a, b, c):
        return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    d1, d2, d3, d4 = o(p1, p2, q1), o(p1, p2, q2), o(q1, q2, p1), o(q1, q2, p2)
    eps = 1e-12
    return (((d1 > eps and d2 < -eps) or (d1 < -eps and d2 > eps))
            and ((d3 > eps and d4 < -eps) or (d3 < -eps and d4 > eps)))


def _verbinde_loecher(pts, aussen, loecher):
    """Fügt die Löcher über Brücken in die Außenkontur ein; liefert eine Liste von Punkt-Indizes."""
    poly = list(aussen)
    for h in sorted(loecher, key=lambda h: -max(pts[i][0] for i in h)):
        m = max(range(len(h)), key=lambda k: pts[h[k]][0])
        mi = h[m]
        kanten = [(poly[k], poly[(k + 1) % len(poly)]) for k in range(len(poly))]
        for g in loecher:
            kanten += [(g[k], g[(k + 1) % len(g)]) for k in range(len(g))]
        beste = None
        for pos, pi in enumerate(poly):
            dist = (pts[pi][0] - pts[mi][0]) ** 2 + (pts[pi][1] - pts[mi][1]) ** 2
            if beste is not None and dist >= beste[0]:
                continue
            if any(_schneidet(pts[mi], pts[pi], pts[a], pts[b]) for a, b in kanten
                   if a not in (mi, pi) and b not in (mi, pi)):
                continue
            beste = (dist, pos)
        if beste is None:
            raise ValueError("Bohrung liegt zu nah an Rand oder anderer Bohrung")
        pos = beste[1]
        drehung = h[m:] + h[:m]
        poly = poly[:pos + 1] + drehung + [mi, poly[pos]] + poly[pos + 1:]
    return poly


def _ohr_dreiecke(pts, poly):
    """Ear-Clipping einer gegen den Uhrzeigersinn orientierten Kontur (mit Brücken)."""
    def kreuz(a, b, c):
        return ((pts[b][0] - pts[a][0]) * (pts[c][1] - pts[a][1])
                - (pts[b][1] - pts[a][1]) * (pts[c][0] - pts[a][0]))

    def gleich(a, b):
        return abs(pts[a][0] - pts[b][0]) < 1e-9 and abs(pts[a][1] - pts[b][1]) < 1e-9

    def drin(p, a, b, c):
        return kreuz(a, b, p) >= -1e-9 and kreuz(b, c, p) >= -1e-9 and kreuz(c, a, p) >= -1e-9

    poly = list(poly)
    dreiecke = []
    while len(poly) > 3:
        n = len(poly)
        wahl = None
        for k in range(n):
            a, b, c = poly[k - 1], poly[k], poly[(k + 1) % n]
            if kreuz(a, b, c) <= 1e-9:
                continue
            if any(not gleich(q, a) and not gleich(q, b) and not gleich(q, c)
                   and drin(q, a, b, c) for q in poly):
                continue
            wahl = k
            break
        if wahl is None:
            # Notausgang bei Rundungsproblemen: Ohr mit kleinster Fläche abschneiden
            wahl = min(range(n), key=lambda k: abs(kreuz(poly[k - 1], poly[k], poly[(k + 1) % n])))
        a, b, c = poly[wahl - 1], poly[wahl], poly[(wahl + 1) % n]
        if kreuz(a, b, c) > 1e-9:
            dreiecke.append([a, b, c])
        del poly[wahl]
    if len(poly) == 3 and kreuz(*poly) > 1e-9:
        dreiecke.append(list(poly))
    return dreiecke


def flansch(d_aussen, d_innen, dicke, lochkreis, n_bohrungen, d_bohrung, segmente=48):
    """Runder Flansch mit Mittelbohrung und n Bohrungen auf dem Lochkreis (Durchmesser).

    Achse z, Dicke von z = 0 bis z = dicke. Die erste Bohrung liegt auf der +x-Achse.
    """
    if not 0 < d_innen < d_aussen or dicke <= 0:
        raise ValueError("Es muss 0 < d_innen < d_aussen und dicke > 0 gelten")
    if n_bohrungen > 0:
        if d_bohrung <= 0:
            raise ValueError("d_bohrung muss positiv sein")
        rl, rb = lochkreis / 2, d_bohrung / 2
        if rl - rb <= d_innen / 2 + 1e-6 or rl + rb >= d_aussen / 2 - 1e-6:
            raise ValueError("Die Bohrungen liegen nicht zwischen Innen- und Außenrand")
        if n_bohrungen > 1 and 2 * rl * math.sin(math.pi / n_bohrungen) <= d_bohrung:
            raise ValueError("Die Bohrungen überlappen sich")
    pts = []

    def kontur(cx, cy, r, n, ccw):
        ids = []
        for i in range(n):
            w = 2 * math.pi * i / n * (1 if ccw else -1)
            pts.append((cx + r * math.cos(w), cy + r * math.sin(w)))
            ids.append(len(pts) - 1)
        return ids

    aussen = kontur(0, 0, d_aussen / 2, segmente, True)
    loecher = [kontur(0, 0, d_innen / 2, segmente, False)]
    seg_b = max(12, segmente // 3)
    for k in range(n_bohrungen):
        w = 2 * math.pi * k / n_bohrungen
        loecher.append(kontur(lochkreis / 2 * math.cos(w), lochkreis / 2 * math.sin(w),
                              d_bohrung / 2, seg_b, False))
    dreiecke = _ohr_dreiecke(pts, _verbinde_loecher(pts, aussen, loecher))

    n = len(pts)
    verts = [[x, y, 0.0] for x, y in pts] + [[x, y, dicke] for x, y in pts]
    faces = [[a + n, b + n, c + n] for a, b, c in dreiecke]      # Deckel, Normale +z
    faces += [[a, c, b] for a, b, c in dreiecke]                  # Boden, Normale -z
    for schleife in [aussen] + loecher:                           # Mantelflächen
        m = len(schleife)
        for i in range(m):
            a, b = schleife[i], schleife[(i + 1) % m]
            faces.append([a, b, b + n])
            faces.append([a, b + n, a + n])
    return _mit_plan(_mesh("Flansch", verts, faces),
                     "Flansch, Durchmesser %s, %d Bohrungen" % (_z(d_aussen), n_bohrungen))


# ---------------------------------------------------------------- Zusammenbauen und Anzeigen

def verschiebe(mesh, dx=0, dy=0, dz=0):
    """Kopie des Meshes, um (dx, dy, dz) mm verschoben."""
    neu = Bauteil(name=mesh.get("name", "Bauteil"),
                  vertices=[[x + dx, y + dy, z + dz] for x, y, z in mesh["vertices"]],
                  faces=[list(f) for f in mesh["faces"]])
    wege = ["%s um %s" % (achse, _z(weg)) for achse, weg in (("x", dx), ("y", dy), ("z", dz)) if weg]
    herkunft = (getattr(mesh, "plan", "") or neu["name"]).split("; verschoben")[0]
    return _mit_plan(neu, herkunft + ("; verschoben: " + ", ".join(wege) if wege else ""))


def vereinige(*meshes, name="Bauteil"):
    """Hängt mehrere Meshes zusammen (ohne Boolesche Verschmelzung). Auch eine Liste von Meshes ist erlaubt: vereinige(teile)."""
    if len(meshes) == 1 and isinstance(meshes[0], (list, tuple)):
        meshes = meshes[0]
    verts, faces = [], []
    for m in meshes:
        offset = len(verts)
        verts += [list(v) for v in m["vertices"]]
        faces += [[i + offset for i in f] for f in m["faces"]]
    # Ohne Anzahl: ein Teil kann selbst vereinigt sein. Woraus, zeigt „Schritt für Schritt“ („aus #13 und #16“).
    return _mit_plan(Bauteil(name=name, vertices=verts, faces=faces), "vereinigt")


# Die 3D-Welt: was setze() hingestellt hat, und was zeige() zuletzt gezeigt hat (für die Prüfungen).
_welt = []
_gezeigt = []


def _neu():
    """Leere Welt. kurs.js und aufgaben.js sorgen damit dafür, dass jeder Lauf von vorn beginnt."""
    del _welt[:]
    del _gezeigt[:]


def setze(teil, x=0, y=0, z=0):
    """Stellt eine Kopie des Teils in die 3D-Welt, um (x, y, z) mm vom Ursprung verschoben. zeige() zeigt alle."""
    if teil is None:
        raise ValueError("setze() hat kein Bauteil bekommen (None). Kommt es aus deiner Funktion? Dann fehlt dort das return.")
    if not isinstance(teil, dict) or "vertices" not in teil:
        raise ValueError("setze() braucht zuerst ein Bauteil, zum Beispiel setze(quader(20, 20, 10), 0, 0, 0)")
    _welt.append(verschiebe(teil, x, y, z))


def zeige(mesh=None, name=None):
    """Zeigt das Bauteil in der Kursausgabe (3D-Vorschau), ohne Angabe alles, was setze() hingestellt hat."""
    if mesh is None:
        if not _welt:
            print("Die 3D-Welt ist noch leer. Stell zuerst mit setze() ein Teil hinein.")
            return
        mesh = _welt[0] if len(_welt) == 1 else vereinige(_welt, name="Modell")
    _gezeigt.append(mesh)
    daten = dict(mesh)
    if name:
        daten["name"] = name
    try:
        import kursausgabe
    except ImportError:
        b = abmessungen(daten)
        print("3D-Vorschau nur im Kurs verfügbar: %s, %.1f x %.1f x %.1f mm, %d Dreiecke"
              % (daten.get("name", "Bauteil"), b[0], b[1], b[2], len(daten["faces"])))
        return
    kursausgabe.zeige("3d", json.dumps(daten))


# ---------------------------------------------------------------- Prüfungen (tests.py der 3D-Aufgaben)

def _koerper(mesh):
    """Zerlegt ein Netz in seine einzelnen Körper: (Mitte x, Mitte y, Unterkante z, Breite, Tiefe, Höhe, Volumen).
    So zählt nur, was zu sehen ist, egal ob mit setze() oder mit vereinige() gebaut."""
    v = mesh["vertices"]
    chef = list(range(len(v)))

    def wurzel(i):
        while chef[i] != i:
            chef[i] = chef[chef[i]]
            i = chef[i]
        return i

    for a, b, c in mesh["faces"]:
        chef[wurzel(b)] = wurzel(a)
        chef[wurzel(c)] = wurzel(a)
    gruppen = {}
    for f in mesh["faces"]:
        gruppen.setdefault(wurzel(f[0]), []).append(f)
    aus = []
    for faces in gruppen.values():
        punkte = [v[i] for f in faces for i in f]
        lo = [min(p[a] for p in punkte) for a in range(3)]
        hi = [max(p[a] for p in punkte) for a in range(3)]
        aus.append(((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2], hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2],
                    volumen({"vertices": v, "faces": faces})))
    return aus


def _pruefe_szene(soll, melde, bei="", tipp=None):
    """Vergleicht das zuletzt Gezeigte mit soll = [(teil, x, y, z), ...]; Reihenfolge egal. melde: fehler() der Prüfung."""
    vor = bei + ": " if bei else ""
    if not _gezeigt:
        melde(vor + "Es ist nichts in 3D zu sehen", tipp="Am Ende des Programms zeigt zeige() alles, was du hingestellt hast.")
    ist = _koerper(_gezeigt[-1])
    ziel = [k for t, x, y, z in soll for k in _koerper(verschiebe(t, x, y, z))]
    ort = lambda k: "x = %s, y = %s, z = %s" % tuple(_z(round(c, 2) + 0.0) for c in k[:3])
    masse = lambda k: " × ".join(_z(c) for c in k[3:6]) + " mm"
    nah = lambda a, b: all(abs(p - q) <= 0.1 for p, q in zip(a, b))
    rest, fehlt = list(ist), []
    for k in ziel:
        treffer = [i for i in rest if nah(i[:6], k[:6]) and abs(i[6] - k[6]) <= 0.01 * k[6]]
        if treffer:
            rest.remove(treffer[0])
        else:
            fehlt.append(k)
    if not fehlt and not rest:
        return
    if not fehlt:
        melde(vor + "%d Teile statt %d" % (len(ist), len(ziel)), tipp="Ein Teil steht doppelt oder ist übrig. Vielleicht noch das aus der Vorlage?")
    if len(ist) != len(ziel):
        melde(vor + "%d %s statt %d" % (len(ist), "Teil" if len(ist) == 1 else "Teile", len(ziel)), tipp=tipp)
    k = fehlt[0]
    dort = [i for i in rest if nah(i[:3], k[:3])]
    if dort and not nah(dort[0][3:6], k[3:6]):
        melde(vor + "Das Teil bei %s misst %s statt %s" % (ort(k), masse(dort[0]), masse(k)), tipp=tipp)
    if dort:
        melde(vor + "Das Teil bei %s hat die falsche Form" % ort(k), tipp=tipp)
    melde(vor + "Bei %s fehlt ein Teil (%s)" % (ort(k), masse(k)), tipp=tipp)
