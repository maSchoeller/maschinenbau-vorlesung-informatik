def _pruefe(n, soll):
    out = run_program([str(n)])
    # Die erste Zeile ist die Eingabeaufforderung, danach folgen die Zahlen.
    gedruckt = [l.strip() for l in out.split("\n")[1:] if l.strip()]
    erwartet = [str(x) for x in soll]
    if len(gedruckt) != len(erwartet):
        fehler("%d Zeilen statt %d" % (len(gedruckt), len(erwartet)), ausgabe=gedruckt[-1] if gedruckt else "")
    for ist, s in zip(gedruckt, erwartet):
        if ist != s:
            fehler("%s statt %s" % (ist, s), ausgabe=ist)

def test_drei():
    """n = 3: die Zeilen 1, 2, 3"""
    _pruefe(3, [1, 2, 3])

def test_grenzfall_eins():
    """Grenzfall n = 1: genau die Zeile 1"""
    _pruefe(1, [1])

def test_grenzfall_null():
    """Grenzfall n = 0: keine Zahl"""
    _pruefe(0, [])

def test_fuenf():
    """n = 5: die Zeilen 1 bis 5"""
    _pruefe(5, [1, 2, 3, 4, 5])
