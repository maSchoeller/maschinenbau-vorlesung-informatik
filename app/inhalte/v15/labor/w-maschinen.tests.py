# Geprüft werden Mittelwert und Schwankung je Maschine, die Aussage und die beiden Linien im Diagramm.
def _datei(name, werte):
    with open(name, "w", encoding="utf-8") as d:
        for w in werte:
            d.write(str(w) + "\n")

_A = [20.02, 19.97, 20.05, 19.96, 20.04, 19.98, 20.03, 19.95]
_B = [20.03, 20.04, 20.03, 20.05, 20.04, 20.03, 20.04, 20.06]

def _dateien(a, b):
    _datei("maschine_a.txt", a)
    _datei("maschine_b.txt", b)

def _ohne_bild(pruefung):
    # plot und show nur mitschreiben: Beim Prüfen entstehen keine Bilder
    import matplotlib.pyplot as plt
    linien, gezeigt = [], []
    echt = plt.plot, plt.show
    plt.plot = lambda *args, **kw: linien.append([float(x) for x in ([a for a in args if isinstance(a, list)] or [[]])[-1]])
    plt.show = lambda *args, **kw: gezeigt.append(1)
    try:
        pruefung()
    finally:
        plt.plot, plt.show = echt
        plt.close("all")
    return linien, gezeigt

def _zahlen(a, b):
    _dateien(a, b)
    soll = []
    for w in (a, b):
        soll += [sum(w) / len(w), max(w) - min(w)]
    _ohne_bild(lambda: pruefe_ausgabe(zahlen=soll, zusammen=True, toleranz=0.006))

def _urteil(a, b, **kw):
    _dateien(a, b)
    _ohne_bild(lambda: pruefe_ausgabe(zeile_mit="gleichmäßig", **kw))

def test_zahlen():
    """A: Mittelwert 20.00, Schwankung 0.10. B: Mittelwert 20.04, Schwankung 0.03"""
    _zahlen(_A, _B)

def test_andere_zahlen():
    """Andere Messwerte und verschieden viele Bolzen"""
    _zahlen([30.10, 30.20, 30.30], [29.5, 30.5])

def test_urteil():
    """Maschine B arbeitet gleichmäßiger, nach dem Tausch der Dateien Maschine A"""
    _urteil(_A, _B, zuerst=["Maschine B", "Maschine A"])
    _urteil(_B, _A, zuerst=["Maschine A", "Maschine B"])

def test_gleich():
    """Grenzfall gleiche Schwankung: beide gleichmäßig"""
    _urteil([20.1, 20.3], [19.4, 19.6], woerter=["beide"])

def test_diagramm():
    """Das Diagramm zeigt beide Messreihen"""
    _dateien(_A, _B)
    linien, gezeigt = _ohne_bild(run_program)
    for name, werte in (("A", _A), ("B", _B)):
        if werte not in linien:
            fehler("Im Diagramm fehlt die Linie für Maschine %s" % name, tipp="Jede Liste braucht eine eigene Zeile mit plt.plot.")
    if not gezeigt:
        fehler("Das Diagramm erscheint nicht", tipp="Am Ende steht plt.show().")
