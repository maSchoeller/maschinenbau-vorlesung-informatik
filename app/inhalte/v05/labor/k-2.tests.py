def _f(x):
    return "%.10g" % x

def _pruefe(grenze, feld, koerner, summe):
    z = zeilen(run_program([str(grenze)]))
    letzte = z[-1] if z else ""
    w = zahlen(letzte)
    erwartet = [float(feld), float(koerner), float(summe)]
    if w == erwartet:
        return
    namen = ["Feld", "Körner", "zusammen"]
    if len(w) != 3:
        fehler("%d Zahlen statt 3 (Feld, Körner, zusammen)" % len(w), ausgabe=letzte)
    i = [k for k in range(3) if w[k] != erwartet[k]][0]
    fehler("%s: %s statt %s" % (namen[i], _f(w[i]), _f(erwartet[i])), ausgabe=letzte)

def test_hundert():
    """Grenze 100: zuletzt Feld 8, 128 Körner, zusammen 255"""
    _pruefe(100, 8, 128, 255)

def test_eine_million():
    """Grenze 1000000: zuletzt Feld 21, 1048576 Körner, zusammen 2097151"""
    _pruefe(1000000, 21, 1048576, 2097151)

def test_dreiundsechzig():
    """Grenze 63: zuletzt Feld 7, 64 Körner, zusammen 127"""
    _pruefe(63, 7, 64, 127)

def test_vierundsechzig():
    """Grenzfall Grenze 64: zuletzt Feld 8, 128 Körner, zusammen 255, denn 64 ist nicht mehr als 64"""
    _pruefe(64, 8, 128, 255)

def test_eins():
    """Grenze 1: zuletzt Feld 2, 2 Körner, zusammen 3"""
    _pruefe(1, 2, 2, 3)

def test_null():
    """Grenzfall Grenze 0: zuletzt Feld 1, 1 Korn, zusammen 1, die Schleife läuft nie"""
    _pruefe(0, 1, 1, 1)
