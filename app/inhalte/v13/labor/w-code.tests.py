# Geprüft werden sechs Zeilen, je Augenzahl 1 bis 6 mit ihrer Anzahl (Zahlen, nicht Wortlaut).

def _pruefe(liste):
    try:
        out, ns = mit_liste("wuerfe", liste)
    except AssertionError as e:
        t = str(e)
        if "IndexError" in t:
            raise AssertionError("Eine 6 braucht den Platz 5: Die Liste beginnt bei 0. Der Platz für den Wurf w ist w - 1.\n" + t)
        raise
    z = zeilen(out)
    # Eine Tabellenzeile hat mindestens zwei Zahlen: die Augenzahl und ihre Anzahl. Überschriften (enden mit „:“) zählen nicht.
    ist = [(w[0], w[1]) for w in (zahlen(l) for l in z if not l.rstrip().endswith(":")) if len(w) >= 2]
    soll = [(float(k), float(liste.count(k))) for k in range(1, 7)]
    if ist != soll:
        hilfe = ""
        if ist and ist[0][0] == 0:
            hilfe = "\nDie Zeilen sollen mit der Augenzahl 1 beginnen: Die Augenzahl ist i + 1."
        elif len(ist) < 6:
            hilfe = "\nEs sollen sechs Zeilen erscheinen, eine für jede Augenzahl, auch für Zahlen ohne Wurf."
        zeig = lambda paare: ", ".join("%d: %d" % p for p in paare) or "keine"
        raise AssertionError("Bei wuerfe = %s sollen sechs Zeilen mit Augenzahl und Anzahl erscheinen, zum Beispiel „2: 3 mal“.\nErwartet: %s\nDein Programm: %s%s" % (liste, zeig(soll), zeig(ist), hilfe))

def test_gemischte_wuerfe():
    """wuerfe = [2, 5, 2, 6, 1, 2, 5]: sechs Zeilen, 2 kommt 3-mal vor"""
    _pruefe([2, 5, 2, 6, 1, 2, 5])

def test_grenzfall_ein_wurf():
    """Grenzfall wuerfe = [4]: 4 kommt einmal vor, alle anderen nullmal"""
    _pruefe([4])

def test_grenzfall_letzter_platz():
    """Grenzfall wuerfe = [6, 6, 6]: die 6 kommt 3-mal vor"""
    _pruefe([6, 6, 6])

def test_grenzfall_erster_platz():
    """Grenzfall wuerfe = [1, 1, 1, 1]: die 1 kommt 4-mal vor"""
    _pruefe([1, 1, 1, 1])

def test_letzter_wurf_aendert():
    """wuerfe = [3, 3, 3, 5]: die 3 kommt 3-mal vor, die 5 einmal"""
    _pruefe([3, 3, 3, 5])
