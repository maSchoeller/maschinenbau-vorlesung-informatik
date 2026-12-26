# 3D-Vorschau

Wiederverwendbare Vorschau für Bauteile, die ein Python-Programm als Dreiecksnetz (Mesh) berechnet. Drehbar, zoombar, mit Maßangabe und STL-Export. Alles läuft im Browser; three.js liegt lokal (r160, `site/assets/vendor/three/`, kein CDN) und wird erst beim ersten Aufruf geladen. Dafür muss die Seite über einen Server laufen (ES-Module, nicht über `file://`).

Demo: `site/werkzeuge/3d-vorschau.html` (Daten aus `site/assets/data/3d-demo.json`, erzeugt mit `bauteil3d.py`).

## Mesh-Format

```json
{"name": "Flansch", "vertices": [[x, y, z], ...], "faces": [[i, j, k], ...]}
```

Einheit Millimeter, z zeigt nach oben, Dreiecke gegen den Uhrzeigersinn von außen gesehen (Normalen nach außen).

## JavaScript

Einbinden (Pfade je nach Seitentiefe):

```html
<link rel="stylesheet" href="../assets/css/vorschau3d.css">
<script src="../assets/js/vorschau3d.js"></script>
```

| Aufruf | Wirkung |
| --- | --- |
| `Vorschau3D.zeige(container, mesh)` | Baut die Ansicht in `container` (Element oder Selektor). `mesh` darf auch ein JSON-Text sein. Gibt ein Handle mit `zuruecksetzen()`, `entsorgen()`, `stl()` zurück. Ein erneuter Aufruf im selben Container ersetzt die Ansicht. |
| `Vorschau3D.stl(mesh)` | ASCII-STL als Text (braucht kein three.js). |

Bedienung: Maus ziehen = drehen, Mausrad = zoomen, rechte Taste = verschieben; Touch: ein Finger dreht, zwei zoomen; Tastatur (Ansicht fokussieren): Pfeile drehen (mit Shift grober), `+` und `-` zoomen, `0` oder Pos1 setzt zurück. Dazu die Knöpfe „Ansicht zurücksetzen“ und „STL herunterladen“ (Dateiname aus `mesh.name`), darunter Abmessungen der Bounding Box und Dreieckszahl. Die Ansicht ist `role="img"` mit Name und Maßen im `aria-label`. Ohne WebGL oder bei nicht ladbarer Bibliothek erscheint ein Hinweis; Maße und STL-Download bleiben nutzbar.

**Farben:** Hintergrund (`--surface`), Gitter (`--k-line`, `--border`, `--linie-stark`) und Kanten (`--code-bg`) kommen aus `dhbw-base.css`. Beim Umschalten hell/dunkel färbt sich die Ansicht um, Blickrichtung und Zoom bleiben. Gedruckt wird immer mit hellen Farben. Die Standbilder aus `Vorschau3D.bild` haben durchsichtigen Grund.

**WebGL-Kontexte:** Browser halten nur rund 16 gleichzeitig. `entsorgen()` gibt den Kontext sofort frei; Ansichten, die nur aus der Seite entfernt wurden (neue Ausgabe), räumt der nächste Aufruf von `zeige`, `buehne` oder `bild` ab. Eine entfernte Ansicht lässt sich deshalb nicht später wieder einhängen.

## Python: `bauteil3d.py`

Reine Standardbibliothek, läuft in Pyodide und normalem Python (`site/assets/py/bauteil3d.py`). Alle Teile haben ihre Achse in z und beginnen bei z = 0.

| Funktion | Ergebnis |
| --- | --- |
| `quader(breite, tiefe, hoehe)` | Quader, mittig auf x und y, von z = 0 bis z = hoehe |
| `zylinder(d, l, segmente=48)` | Vollzylinder |
| `ring(d_aussen, d_innen, l)` | Hohlzylinder |
| `welle(absaetze)` | Gestufte Welle aus `[(Durchmesser, Länge), ...]` |
| `flansch(d_aussen, d_innen, dicke, lochkreis, n_bohrungen, d_bohrung)` | Flansch mit echten Bohrungen (`lochkreis` = Lochkreisdurchmesser) |
| `setze(teil, x, y, z)` | Stellt eine Kopie in die 3D-Welt (Liste `_welt`). Jeder Lauf beginnt mit leerer Welt: `kurs.js` entlädt das Modul, `_run_user` in `aufgaben.js` ruft vor jedem Testlauf `_neu()` auf |
| `verschiebe(mesh, dx, dy, dz)` | Kopie, verschoben |
| `vereinige(mesh1, mesh2, ..., name=)` oder `vereinige(liste, name=)` | Meshes zusammenhängen (keine boolesche Vereinigung); auch eine Liste von Meshes ist erlaubt |
| `volumen(mesh)`, `abmessungen(mesh)` | Volumen in mm³, Bounding Box (x, y, z) |
| `zeige()` | Zeigt alles, was mit `setze` hingestellt wurde; bei leerer Welt ein Hinweis |
| `zeige(mesh, name=None)` | Sendet das Mesh per `kursausgabe.zeige('3d', json)` an die Vorschau; ohne Modul `kursausgabe` nur ein Hinweis mit den Maßen |

Die Netze sind geschlossen (jede Kante in genau zwei Dreiecken) und das Volumen ist positiv und entspricht dem Sollvolumen des facettierten Körpers.

**Aufgaben prüfen:** `_pruefe_szene(soll, fehler, bei="", tipp=None)` vergleicht das zuletzt Gezeigte mit einer Liste `[(teil, x, y, z), ...]`. Es zerlegt das Netz in einzelne Körper, deshalb gelten `setze` und `vereinige`/`verschiebe` gleichermaßen, und die Reihenfolge ist egal. In `tests.py`: `from bauteil3d import _pruefe_szene, quader`, dann `run_program([...])` (Modus `programm`) und `_pruefe_szene(...)`.

## Beispiel für V20: Klasse `Flansch`

```python
import bauteil3d

class Flansch:
    def __init__(self, d_aussen, d_innen, dicke, lochkreis, n, d_bohrung):
        self.d_aussen = d_aussen
        self.d_innen = d_innen
        self.dicke = dicke
        self.lochkreis = lochkreis
        self.n = n
        self.d_bohrung = d_bohrung

    def mesh(self):
        return bauteil3d.flansch(self.d_aussen, self.d_innen, self.dicke,
                                 self.lochkreis, self.n, self.d_bohrung)

f = Flansch(120, 40, 15, 90, 6, 11)
bauteil3d.zeige(f.mesh(), "Flansch DN40")
```

Ausgabe im Labor: die Vorschau erscheint unter der Textausgabe, mit „STL herunterladen“. Aufgabenidee: Studierende ändern `n` oder `lochkreis` und sehen sofort die Wirkung; ungültige Maße (Bohrung ragt über den Rand) lösen einen `ValueError` mit verständlicher Meldung aus.

## Beispiel: Aufgabe mit 3D-Vorschau (Termin 06, „Leiter“)

Eine Code-Aufgabe lädt das Modul über `data-files` ins Arbeitsverzeichnis; der Pfad ist relativ zur Lektionsseite (`../assets/py/bauteil3d.py`). Die Labor-Seite muss `kurs.js` einbinden. Ohne `data-files` meldet der Lauf „ModuleNotFoundError … import vergessen?“, was dann in die Irre führt.

```mdx
<Aufgabe art="code" id="d-1" data-mode="programm" data-files="../assets/py/bauteil3d.py" data-timeout="10000">

<div class="a-task__text">

**Auftrag:** Bau sieben Sprossen mit einer Schleife. …

<Zielbild datei="v06-d-1" titel="So soll es aussehen" alt="Leiter aus zwei Holmen und sieben Sprossen" />

</div>

<Editor datei="labor/d-1.vorlage.py" aria-label="Python-Code: Leiter" />

<Python rolle="tests" datei="labor/d-1.tests.py" />

<Python rolle="solution" datei="labor/d-1.solution.py" />

</Aufgabe>
```

`d-1.vorlage.py` (so liegt sie in `app/inhalte/v06/labor/`):

```python
from bauteil3d import *

# Die beiden Holme stehen schon.
setze(quader(8, 8, 280), -30, 0, 0)
setze(quader(8, 8, 280), 30, 0, 0)
# Hier fehlen die Sprossen.
zeige()
```

Kern von `d-1.tests.py`: Der Test führt das Programm aus und vergleicht die gebaute Welt mit den erwarteten Teilen. Reihenfolge und Schreibweise sind egal, Form, Maße und Lage zählen.

```python
from bauteil3d import _pruefe_szene, quader

def test_leiter():
    """Zwei Holme und sieben Sprossen"""
    run_program([])
    holme = [(quader(8, 8, 280), x, 0, 0) for x in (-30, 30)]
    sprossen = [(quader(60, 6, 6), 0, 0, 30 + 40 * i) for i in range(7)]
    _pruefe_szene(holme + sprossen, fehler, tipp="Die unterste Sprosse beginnt bei 30 mm.")
```

Das Zielbild entsteht aus der Musterlösung: `node skripte/zielbilder.mjs v06-d-1`. Wer Volumen prüft, vergleicht mit dem facettierten Sollwert (`volumen(zylinder(...))`), nicht mit π · r² · l (rund 0,3 % Unterschied). Im Testmodus wird die Vorschau ohne Handler verworfen, ohne Fehler. Der erste Lauf lädt Pyodide (rund 10 MB; `bauteil3d` braucht nur `json` und `math`). Die Schreibweise der Aufgaben steht in `docs/app/INHALTE.md`.

## Anbindung an den Python-Runner

Nachricht vom Worker: `{type: 'rich', art: '3d', daten: <Mesh>}`; der Main-Thread ruft `Vorschau3D.zeige(container, daten)` auf (siehe `SCHNITTSTELLEN.md`, Abschnitt 3).

## three.js aktualisieren

`npm pack three@<version>`, `build/three.module.min.js` und `examples/jsm/controls/OrbitControls.js` nach `site/assets/vendor/three/` kopieren, in `OrbitControls.js` den Import `from 'three'` auf `from './three.module.min.js'` ändern, `VERSION.md` und `LICENSE` nachziehen.
