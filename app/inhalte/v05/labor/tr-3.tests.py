def _pruefe(eingaben, soll):
    z = zeilen(run_program([str(e) for e in eingaben]))
    letzte = z[-1] if z else ""
    w = zahlen(letzte)
    if w and abs(w[-1] - soll) < 0.05:
        return
    tipp = None
    if w and abs(w[-1] - sum(eingaben[1:])) < 0.05:
        tipp = "Das ist die Summe. Teile sie durch die Anzahl der Läufe."
    fehler("%.1f statt %.1f" % (w[-1], soll) if w else "Zahl %.1f fehlt" % soll, ausgabe=letzte, tipp=tipp)

def test_drei_laeufe():
    """3 Läufe: 62, 58, 60: zuletzt Durchschnitt 60.0 s"""
    _pruefe([3, 62, 58, 60], 60.0)

def test_grenzfall_ein_lauf():
    """Grenzfall 1 Lauf: 75: zuletzt Durchschnitt 75.0 s"""
    _pruefe([1, 75], 75.0)

def test_vier_laeufe():
    """4 Läufe: 50, 55, 61, 60: zuletzt Durchschnitt 56.5 s"""
    _pruefe([4, 50, 55, 61, 60], 56.5)

def test_zwei_laeufe():
    """2 Läufe: 40, 45: zuletzt Durchschnitt 42.5 s"""
    _pruefe([2, 40, 45], 42.5)
