# Geprüft werden die Urteile der drei Runden (unentschieden, Ich gewinne, Du gewinnst) in der richtigen Reihenfolge, nicht der Wortlaut.

U, I, D = "Unentschieden", "Ich gewinne", "Du gewinnst"
ARTEN = (
    (U, ("unentschieden", "gleichstand", "remis")),
    (I, ("ich gewinne", "ich habe gewonnen", "ich siege")),
    (D, ("du gewinnst", "du hast gewonnen", "du siegst")),
)

def _art(zeile):
    gefunden = [name for name, woerter in ARTEN if any(enthaelt(zeile, w) for w in woerter)]
    return gefunden[0] if len(gefunden) == 1 else None

def _pruefe(eingaben, folge):
    z = zeilen(run_program([str(e) for e in eingaben]))
    # Die Aufforderungen zählen nicht: Es zählen nur die Zeilen mit dem Urteil.
    gesehen = [a for a in (_art(l) for l in z) if a]
    zeige = ", ".join(gesehen)
    if len(gesehen) == 1:
        fehler("1 Urteil statt %d" % len(folge), ausgabe=zeige, tipp="Die Ausgabe gehört in die Schleife.")
    if len(gesehen) == len(folge) - 1:
        for j in range(len(folge)):
            if folge[:j] + folge[j + 1:] == gesehen:
                fehler("Urteil für Runde %d fehlt" % (j + 1), ausgabe=zeige)
    for i, (ist, soll) in enumerate(zip(gesehen, folge)):
        if ist != soll:
            fehler("„%s“ statt „%s“ in Runde %d" % (ist, soll, i + 1), ausgabe=zeige,
                   tipp="Prüf, wer bei diesem Zug gewinnt." if {ist, soll} == {I, D} else None)
    if len(gesehen) < len(folge):
        fehler("Urteil für Runde %d fehlt" % (len(gesehen) + 1), ausgabe=zeige)
    if len(gesehen) > len(folge):
        fehler("%d Urteile statt %d" % (len(gesehen), len(folge)), ausgabe=zeige)

def test_gemischt():
    """Eingaben 1 3, 2 1, 3 3: Ich gewinne, Ich gewinne, Unentschieden"""
    _pruefe([1, 3, 2, 1, 3, 3], [I, I, U])

def test_dreimal_verloren():
    """Eingaben 1 2, 1 2, 1 2: dreimal Du gewinnst"""
    _pruefe([1, 2, 1, 2, 1, 2], [D, D, D])

def test_grenzfall_dreimal_gleich():
    """Grenzfall 2 2, 2 2, 2 2: dreimal Unentschieden"""
    _pruefe([2, 2, 2, 2, 2, 2], [U, U, U])

def test_letzte_runde_entscheidet():
    """Eingaben 2 1, 3 2, 1 2: Ich gewinne, Ich gewinne, Du gewinnst (die dritte Runde entscheidet)"""
    _pruefe([2, 1, 3, 2, 1, 2], [I, I, D])

def test_dreimal_gewonnen():
    """Eingaben 2 1, 3 2, 3 2: dreimal Ich gewinne"""
    _pruefe([2, 1, 3, 2, 3, 2], [I, I, I])
